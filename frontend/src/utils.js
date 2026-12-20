/** Formata número como moeda BRL. */
export function formatBRL(value) {
  return Number(value).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

/** Formata data ISO (YYYY-MM-DD) para DD/MM/YYYY. */
export function formatDate(iso) {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

/** Label legível para account_type. */
export const ACCOUNT_TYPE_LABELS = {
  CHECKING:   'Conta Corrente',
  CASH:       'Dinheiro',
  SAVINGS:    'Caixinha / Reserva',
  INVESTMENT: 'Investimentos',
}

export const TRANSACTION_TYPE_LABELS = {
  INCOME:         'Receita',
  EXPENSE:        'Despesa',
  CREDIT_EXPENSE: 'Compra no Cartão',
  TRANSFER:       'Transferência',
}

export const LOAN_STATUS_LABELS = {
  OPEN:    'Aberto',
  PARTIAL: 'Parcialmente Quitado',
  PAID:    'Quitado',
}
