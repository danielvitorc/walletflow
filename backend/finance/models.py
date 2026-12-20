from decimal import Decimal

from django.db import models


class Account(models.Model):
    """
    Onde o dinheiro fica guardado.

    Exemplos: Conta Corrente, Dinheiro, Caixinha/Reserva, Investimentos.
    O campo `is_savings` distingue contas de reserva/investimento das contas
    correntes para o cálculo do saldo livre no dashboard.
    """

    class AccountType(models.TextChoices):
        CHECKING = 'CHECKING', 'Conta Corrente'
        CASH = 'CASH', 'Dinheiro'
        SAVINGS = 'SAVINGS', 'Caixinha / Reserva'
        INVESTMENT = 'INVESTMENT', 'Investimentos'

    name = models.CharField('nome', max_length=100)
    account_type = models.CharField(
        'tipo',
        max_length=20,
        choices=AccountType.choices,
        default=AccountType.CHECKING,
    )
    balance = models.DecimalField(
        'saldo',
        max_digits=14,
        decimal_places=2,
        default=Decimal('0.00'),
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Conta'
        verbose_name_plural = 'Contas'
        ordering = ['name']

    def __str__(self):
        return f'{self.name} ({self.get_account_type_display()})'

    @property
    def is_savings(self):
        return self.account_type in (
            self.AccountType.SAVINGS,
            self.AccountType.INVESTMENT,
        )


class CreditCard(models.Model):
    """
    Cartão de crédito.

    Compras no cartão acumulam na fatura (`current_bill`) e só descontam
    da conta vinculada quando a fatura for paga manualmente.
    """

    name = models.CharField('nome', max_length=100)
    limit = models.DecimalField(
        'limite',
        max_digits=14,
        decimal_places=2,
    )
    current_bill = models.DecimalField(
        'fatura atual',
        max_digits=14,
        decimal_places=2,
        default=Decimal('0.00'),
    )
    closing_day = models.PositiveSmallIntegerField('dia de fechamento')
    due_day = models.PositiveSmallIntegerField('dia de vencimento')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Cartão de Crédito'
        verbose_name_plural = 'Cartões de Crédito'
        ordering = ['name']

    def __str__(self):
        return self.name


class Category(models.Model):
    """
    Classifica receitas e despesas para os gráficos.
    """

    class CategoryType(models.TextChoices):
        INCOME = 'INCOME', 'Receita'
        EXPENSE = 'EXPENSE', 'Despesa'

    name = models.CharField('nome', max_length=100)
    category_type = models.CharField(
        'tipo',
        max_length=10,
        choices=CategoryType.choices,
    )
    color = models.CharField(
        'cor (hex)',
        max_length=7,
        default='#6366f1',
        help_text='Cor usada no gráfico de pizza, ex.: #6366f1',
    )

    class Meta:
        verbose_name = 'Categoria'
        verbose_name_plural = 'Categorias'
        ordering = ['name']

    def __str__(self):
        return f'{self.name} ({self.get_category_type_display()})'


class Transaction(models.Model):
    """
    Movimentação financeira.

    Tipos:
    - INCOME         → receita que entra em uma conta
    - EXPENSE        → despesa direta (Pix, débito, dinheiro) que sai de uma conta
    - CREDIT_EXPENSE → compra no cartão; acumula na fatura, não sai da conta
    - TRANSFER       → movimentação entre contas próprias; não entra nos gráficos
    """

    class TransactionType(models.TextChoices):
        INCOME = 'INCOME', 'Receita'
        EXPENSE = 'EXPENSE', 'Despesa'
        CREDIT_EXPENSE = 'CREDIT_EXPENSE', 'Compra no Cartão'
        TRANSFER = 'TRANSFER', 'Transferência'

    transaction_type = models.CharField(
        'tipo',
        max_length=20,
        choices=TransactionType.choices,
    )
    description = models.CharField('descrição', max_length=200)
    amount = models.DecimalField(
        'valor',
        max_digits=14,
        decimal_places=2,
    )
    date = models.DateField('data')

    # Conta de origem (obrigatória para INCOME, EXPENSE, TRANSFER)
    account = models.ForeignKey(
        Account,
        on_delete=models.PROTECT,
        related_name='transactions',
        null=True,
        blank=True,
        verbose_name='conta',
    )

    # Conta de destino (obrigatória para TRANSFER)
    destination_account = models.ForeignKey(
        Account,
        on_delete=models.PROTECT,
        related_name='incoming_transfers',
        null=True,
        blank=True,
        verbose_name='conta destino',
    )

    # Cartão (obrigatório para CREDIT_EXPENSE)
    credit_card = models.ForeignKey(
        CreditCard,
        on_delete=models.PROTECT,
        related_name='transactions',
        null=True,
        blank=True,
        verbose_name='cartão de crédito',
    )

    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        related_name='transactions',
        null=True,
        blank=True,
        verbose_name='categoria',
    )

    notes = models.TextField('observações', blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Transação'
        verbose_name_plural = 'Transações'
        ordering = ['-date', '-created_at']

    def __str__(self):
        return f'{self.get_transaction_type_display()} | {self.description} | R$ {self.amount}'


class Loan(models.Model):
    """
    Dinheiro emprestado a terceiros.

    Sai da conta, mas é tratado como ativo a receber — não aparece nos
    gráficos de despesa. O saldo da conta é debitado no momento do registro.
    """

    class LoanStatus(models.TextChoices):
        OPEN = 'OPEN', 'Aberto'
        PARTIAL = 'PARTIAL', 'Parcialmente Quitado'
        PAID = 'PAID', 'Quitado'

    borrower = models.CharField('devedor', max_length=150)
    amount = models.DecimalField(
        'valor emprestado',
        max_digits=14,
        decimal_places=2,
    )
    amount_paid = models.DecimalField(
        'valor recebido',
        max_digits=14,
        decimal_places=2,
        default=Decimal('0.00'),
    )
    account = models.ForeignKey(
        Account,
        on_delete=models.PROTECT,
        related_name='loans',
        verbose_name='conta de origem',
    )
    date = models.DateField('data do empréstimo')
    due_date = models.DateField('data de vencimento', null=True, blank=True)
    status = models.CharField(
        'status',
        max_length=10,
        choices=LoanStatus.choices,
        default=LoanStatus.OPEN,
    )
    notes = models.TextField('observações', blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Empréstimo'
        verbose_name_plural = 'Empréstimos'
        ordering = ['-date']

    def __str__(self):
        return f'Empréstimo para {self.borrower} | R$ {self.amount} ({self.get_status_display()})'

    @property
    def amount_pending(self):
        """Valor ainda a receber."""
        return self.amount - self.amount_paid
