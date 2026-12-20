from rest_framework import serializers

from .models import Account, Category, CreditCard, Loan, Transaction


class AccountSerializer(serializers.ModelSerializer):
    is_savings = serializers.SerializerMethodField()

    class Meta:
        model = Account
        fields = ['id', 'name', 'account_type', 'balance', 'is_savings', 'created_at']
        read_only_fields = ['created_at']

    def get_is_savings(self, obj):
        return obj.is_savings


class CreditCardSerializer(serializers.ModelSerializer):
    class Meta:
        model = CreditCard
        fields = [
            'id', 'name', 'limit', 'current_bill',
            'closing_day', 'due_day', 'created_at',
        ]
        read_only_fields = ['created_at']


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'category_type', 'color']


class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = [
            'id', 'transaction_type', 'description', 'amount', 'date',
            'account', 'destination_account', 'credit_card', 'category',
            'notes', 'created_at',
        ]
        read_only_fields = ['created_at']

    def validate(self, data):
        t = data.get('transaction_type')

        if t in ('INCOME', 'EXPENSE') and not data.get('account'):
            raise serializers.ValidationError(
                {'account': 'Obrigatório para receitas e despesas diretas.'}
            )

        if t == 'TRANSFER':
            if not data.get('account'):
                raise serializers.ValidationError(
                    {'account': 'Obrigatório para transferências.'}
                )
            if not data.get('destination_account'):
                raise serializers.ValidationError(
                    {'destination_account': 'Obrigatório para transferências.'}
                )
            if data.get('account') == data.get('destination_account'):
                raise serializers.ValidationError(
                    'Conta de origem e destino não podem ser iguais.'
                )

        if t == 'CREDIT_EXPENSE' and not data.get('credit_card'):
            raise serializers.ValidationError(
                {'credit_card': 'Obrigatório para compras no cartão.'}
            )

        return data


class LoanSerializer(serializers.ModelSerializer):
    amount_pending = serializers.DecimalField(
        max_digits=14, decimal_places=2, read_only=True
    )

    class Meta:
        model = Loan
        fields = [
            'id', 'borrower', 'amount', 'amount_paid', 'amount_pending',
            'account', 'date', 'due_date', 'status', 'notes', 'created_at',
        ]
        read_only_fields = ['created_at']

    def validate(self, data):
        amount = data.get('amount', getattr(self.instance, 'amount', None))
        amount_paid = data.get('amount_paid', getattr(self.instance, 'amount_paid', 0))
        if amount_paid > amount:
            raise serializers.ValidationError(
                {'amount_paid': 'Valor recebido não pode ser maior que o valor emprestado.'}
            )
        return data


# ---------------------------------------------------------------------------
# Dashboard
# ---------------------------------------------------------------------------

class DashboardSummarySerializer(serializers.Serializer):
    """Cards consolidados do topo do dashboard."""

    free_balance = serializers.DecimalField(max_digits=14, decimal_places=2)
    savings_total = serializers.DecimalField(max_digits=14, decimal_places=2)
    current_bill = serializers.DecimalField(max_digits=14, decimal_places=2)
    loans_receivable = serializers.DecimalField(max_digits=14, decimal_places=2)


class PieChartItemSerializer(serializers.Serializer):
    """Um slice do gráfico de pizza (despesas por categoria)."""

    category_id = serializers.IntegerField()
    category_name = serializers.CharField()
    color = serializers.CharField()
    total = serializers.DecimalField(max_digits=14, decimal_places=2)


class BarChartItemSerializer(serializers.Serializer):
    """Um mês/período do gráfico de barras (receitas vs. despesas)."""

    period = serializers.CharField()   # ex.: "2026-12"
    income = serializers.DecimalField(max_digits=14, decimal_places=2)
    expense = serializers.DecimalField(max_digits=14, decimal_places=2)


class DashboardSerializer(serializers.Serializer):
    summary = DashboardSummarySerializer()
    pie_chart = PieChartItemSerializer(many=True)
    bar_chart = BarChartItemSerializer(many=True)
