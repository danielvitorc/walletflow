import { useEffect, useState } from 'react'
import LoanForm from '../components/forms/LoanForm'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import PageHeader from '../components/ui/PageHeader'
import { deleteLoan, getAccounts, getLoans, updateLoan } from '../services/api'
import { formatBRL, formatDate, LOAN_STATUS_LABELS } from '../utils'
import styles from './ListPage.module.css'

const STATUS_COLOR = {
  OPEN:    '#fbbf24',
  PARTIAL: '#818cf8',
  PAID:    '#34d399',
}

export default function LoansPage() {
  const [loans, setLoans] = useState([])
  const [accounts, setAccounts] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(true)

  async function load() {
    const [l, a] = await Promise.all([getLoans(), getAccounts()])
    setLoans(l.data)
    setAccounts(a.data)
  }

  useEffect(() => { load().finally(() => setLoading(false)) }, [])

  async function handleMarkPaid(loan) {
    await updateLoan(loan.id, { amount_paid: loan.amount })
    load()
  }

  async function handleDelete(id) {
    if (!confirm('Remover este empréstimo?')) return
    await deleteLoan(id)
    load()
  }

  return (
    <div>
      <PageHeader
        title="Empréstimos"
        action={<Button onClick={() => setShowModal(true)}>+ Novo Empréstimo</Button>}
      />

      {showModal && (
        <Modal title="Novo Empréstimo" onClose={() => setShowModal(false)}>
          <LoanForm
            accounts={accounts}
            onSuccess={() => { setShowModal(false); load() }}
          />
        </Modal>
      )}

      {loading ? (
        <p className={styles.empty}>Carregando…</p>
      ) : loans.length === 0 ? (
        <p className={styles.empty}>Nenhum empréstimo registrado.</p>
      ) : (
        <div className={styles.table}>
          <div className={`${styles.row} ${styles.head}`}>
            <span>Devedor</span>
            <span>Valor</span>
            <span>A Receber</span>
            <span>Vencimento</span>
            <span>Status</span>
            <span />
          </div>
          {loans.map((l) => {
            const color = STATUS_COLOR[l.status] ?? '#94a3b8'
            return (
              <div key={l.id} className={styles.row}>
                <span>{l.borrower}</span>
                <span className={styles.muted}>{formatBRL(l.amount)}</span>
                <span className={styles.amount}>{formatBRL(l.amount_pending)}</span>
                <span className={styles.muted}>{formatDate(l.due_date)}</span>
                <span>
                  <span
                    className={styles.badge}
                    style={{ background: color + '25', color }}
                  >
                    {LOAN_STATUS_LABELS[l.status]}
                  </span>
                </span>
                <span className={styles.actions}>
                  {l.status !== 'PAID' && (
                    <Button size="sm" variant="ghost" onClick={() => handleMarkPaid(l)}>
                      Quitado
                    </Button>
                  )}
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(l.id)}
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
