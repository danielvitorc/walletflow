import { useEffect, useState } from 'react'
import TransactionForm from '../components/forms/TransactionForm'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import PageHeader from '../components/ui/PageHeader'
import {
  deleteTransaction,
  getAccounts,
  getCategories,
  getCreditCards,
  getTransactions,
} from '../services/api'
import { formatBRL, formatDate, TRANSACTION_TYPE_LABELS } from '../utils'
import styles from './ListPage.module.css'

const TYPE_BADGE = {
  INCOME:         { label: 'Receita',     color: '#34d399' },
  EXPENSE:        { label: 'Despesa',     color: '#f87171' },
  CREDIT_EXPENSE: { label: 'Cartão',      color: '#fbbf24' },
  TRANSFER:       { label: 'Transf.',     color: '#818cf8' },
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([])
  const [accounts, setAccounts] = useState([])
  const [cards, setCards] = useState([])
  const [categories, setCategories] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(true)

  async function load() {
    const [t, a, c, cat] = await Promise.all([
      getTransactions(),
      getAccounts(),
      getCreditCards(),
      getCategories(),
    ])
    setTransactions(t.data)
    setAccounts(a.data)
    setCards(c.data)
    setCategories(cat.data)
  }

  useEffect(() => { load().finally(() => setLoading(false)) }, [])

  async function handleDelete(id) {
    if (!confirm('Remover esta transação?')) return
    await deleteTransaction(id)
    load()
  }

  function handleSuccess() {
    setShowModal(false)
    load()
  }

  return (
    <div>
      <PageHeader
        title="Transações"
        action={<Button onClick={() => setShowModal(true)}>+ Nova Transação</Button>}
      />

      {showModal && (
        <Modal title="Nova Transação" onClose={() => setShowModal(false)}>
          <TransactionForm
            accounts={accounts}
            creditCards={cards}
            categories={categories}
            onSuccess={handleSuccess}
          />
        </Modal>
      )}

      {loading ? (
        <p className={styles.empty}>Carregando…</p>
      ) : transactions.length === 0 ? (
        <p className={styles.empty}>Nenhuma transação registrada.</p>
      ) : (
        <div className={styles.table}>
          <div className={`${styles.row} ${styles.head}`}>
            <span>Data</span>
            <span>Descrição</span>
            <span>Tipo</span>
            <span>Valor</span>
            <span />
          </div>
          {transactions.map((t) => {
            const badge = TYPE_BADGE[t.transaction_type] ?? {}
            return (
              <div key={t.id} className={styles.row}>
                <span className={styles.muted}>{formatDate(t.date)}</span>
                <span>{t.description}</span>
                <span>
                  <span
                    className={styles.badge}
                    style={{ background: badge.color + '25', color: badge.color }}
                  >
                    {badge.label}
                  </span>
                </span>
                <span className={styles.amount}>{formatBRL(t.amount)}</span>
                <span>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(t.id)}
                  >
                    ✕
                  </Button>
                </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
