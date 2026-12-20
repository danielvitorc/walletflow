from decimal import Decimal

from django.db import transaction as db_transaction
from django.db.models import Sum
from django.db.models.functions import TruncMonth
from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Account, Category, CreditCard, Loan, Transaction
from .serializers import (
    AccountSerializer,
    BarChartItemSerializer,
    CategorySerializer,
    CreditCardSerializer,
    DashboardSerializer,
    LoanSerializer,
    PieChartItemSerializer,
    TransactionSerializer,
)


class AccountViewSet(viewsets.ModelViewSet):
    queryset = Account.objects.all()
    serializer_class = AccountSerializer


class CreditCardViewSet(viewsets.ModelViewSet):
    queryset = CreditCard.objects.all()
    serializer_class = CreditCardSerializer


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer


class TransactionViewSet(viewsets.ModelViewSet):
    queryset = Transaction.objects.select_related(
        'account', 'destination_account', 'credit_card', 'category'
    ).all()
    serializer_class = TransactionSerializer

    def perform_create(self, serializer):
        """Atualiza saldos de contas e fatura do cartão ao registrar transação."""
        with db_transaction.atomic():
            t = serializer.save()
            _apply_transaction_effects(t)

    def perform_destroy(self, instance):
        """Reverte os efeitos no saldo antes de deletar."""
        with db_transaction.atomic():
            _revert_transaction_effects(instance)
            instance.delete()


class LoanViewSet(viewsets.ModelViewSet):
    queryset = Loan.objects.select_related('account').all()
    serializer_class = LoanSerializer

    def perform_create(self, serializer):
        """Debita o valor emprestado da conta de origem."""
        with db_transaction.atomic():
            loan = serializer.save()
            account = loan.account
            account.balance -= loan.amount
            account.save(update_fields=['balance'])

    def perform_update(self, serializer):
        """
        Ao atualizar amount_paid, credita a diferença de volta à conta
        e ajusta o status automaticamente.
        """
        with db_transaction.atomic():
            old_paid = self.get_object().amount_paid
            loan = serializer.save()
            diff = loan.amount_paid - old_paid
            if diff > 0:
                loan.account.balance += diff
                loan.account.save(update_fields=['balance'])
            # Atualiza status automaticamente
            if loan.amount_paid >= loan.amount:
                loan.status = Loan.LoanStatus.PAID
            elif loan.amount_paid > 0:
                loan.status = Loan.LoanStatus.PARTIAL
            loan.save(update_fields=['status'])


# ---------------------------------------------------------------------------
# Dashboard
# ---------------------------------------------------------------------------

@api_view(['GET'])
def dashboard(request):
    """
    Endpoint consolidado para o dashboard.

    Retorna:
    - summary: saldo livre, total em reservas, fatura atual, total a receber
    - pie_chart: despesas agrupadas por categoria (últimos 30 dias)
    - bar_chart: receitas vs. despesas por mês (últimos 6 meses)
    """

    # --- Summary cards ---------------------------------------------------

    accounts = Account.objects.all()

    free_balance = sum(
        a.balance for a in accounts if not a.is_savings
    )
    savings_total = sum(
        a.balance for a in accounts if a.is_savings
    )

    current_bill = CreditCard.objects.aggregate(
        total=Sum('current_bill')
    )['total'] or Decimal('0.00')

    loans_receivable = Loan.objects.exclude(
        status=Loan.LoanStatus.PAID
    ).aggregate(
        total=Sum('amount') - Sum('amount_paid')
    )['total'] or Decimal('0.00')

    summary = {
        'free_balance': free_balance,
        'savings_total': savings_total,
        'current_bill': current_bill,
        'loans_receivable': loans_receivable,
    }

    # --- Pie chart: despesas por categoria (mês corrente) ----------------
    today = timezone.localdate()
    month_start = today.replace(day=1)

    pie_qs = (
        Transaction.objects.filter(
            transaction_type__in=(
                Transaction.TransactionType.EXPENSE,
                Transaction.TransactionType.CREDIT_EXPENSE,
            ),
            date__gte=month_start,
            category__isnull=False,
        )
        .values('category__id', 'category__name', 'category__color')
        .annotate(total=Sum('amount'))
        .order_by('-total')
    )

    pie_chart = [
        {
            'category_id': row['category__id'],
            'category_name': row['category__name'],
            'color': row['category__color'],
            'total': row['total'],
        }
        for row in pie_qs
    ]

    # --- Bar chart: receitas vs. despesas por mês (últimos 6 meses) ------
    from calendar import monthrange

    # Data de início: primeiro dia do mês de 5 meses atrás
    month = today.month - 5
    year = today.year + (month - 1) // 12
    month = ((month - 1) % 12) + 1
    six_months_ago = today.replace(year=year, month=month, day=1)

    bar_qs = (
        Transaction.objects.filter(
            transaction_type__in=(
                Transaction.TransactionType.INCOME,
                Transaction.TransactionType.EXPENSE,
                Transaction.TransactionType.CREDIT_EXPENSE,
            ),
            date__gte=six_months_ago,
        )
        .annotate(month=TruncMonth('date'))
        .values('month', 'transaction_type')
        .annotate(total=Sum('amount'))
        .order_by('month')
    )

    # Consolida por período
    bar_map: dict = {}
    for row in bar_qs:
        period = row['month'].strftime('%Y-%m')
        if period not in bar_map:
            bar_map[period] = {'period': period, 'income': Decimal('0'), 'expense': Decimal('0')}
        if row['transaction_type'] == Transaction.TransactionType.INCOME:
            bar_map[period]['income'] += row['total']
        else:
            bar_map[period]['expense'] += row['total']

    bar_chart = list(bar_map.values())

    # --- Resposta --------------------------------------------------------
    data = {
        'summary': summary,
        'pie_chart': pie_chart,
        'bar_chart': bar_chart,
    }

    serializer = DashboardSerializer(data)
    return Response(serializer.data)


# ---------------------------------------------------------------------------
# Helpers internos
# ---------------------------------------------------------------------------

def _apply_transaction_effects(t: Transaction):
    """Atualiza saldo de conta e/ou fatura do cartão após criação."""
    if t.transaction_type == Transaction.TransactionType.INCOME:
        t.account.balance += t.amount
        t.account.save(update_fields=['balance'])

    elif t.transaction_type == Transaction.TransactionType.EXPENSE:
        t.account.balance -= t.amount
        t.account.save(update_fields=['balance'])

    elif t.transaction_type == Transaction.TransactionType.CREDIT_EXPENSE:
        # Acumula na fatura — não toca no saldo da conta
        t.credit_card.current_bill += t.amount
        t.credit_card.save(update_fields=['current_bill'])

    elif t.transaction_type == Transaction.TransactionType.TRANSFER:
        t.account.balance -= t.amount
        t.account.save(update_fields=['balance'])
        t.destination_account.balance += t.amount
        t.destination_account.save(update_fields=['balance'])


def _revert_transaction_effects(t: Transaction):
    """Reverte os efeitos de uma transação antes de deletá-la."""
    if t.transaction_type == Transaction.TransactionType.INCOME:
        t.account.balance -= t.amount
        t.account.save(update_fields=['balance'])

    elif t.transaction_type == Transaction.TransactionType.EXPENSE:
        t.account.balance += t.amount
        t.account.save(update_fields=['balance'])

    elif t.transaction_type == Transaction.TransactionType.CREDIT_EXPENSE:
        t.credit_card.current_bill -= t.amount
        t.credit_card.save(update_fields=['current_bill'])

    elif t.transaction_type == Transaction.TransactionType.TRANSFER:
        t.account.balance += t.amount
        t.account.save(update_fields=['balance'])
        t.destination_account.balance -= t.amount
        t.destination_account.save(update_fields=['balance'])
