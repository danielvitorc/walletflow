import { useEffect, useState } from 'react'
import AccountForm from '../components/forms/AccountForm'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import PageHeader from '../components/ui/PageHeader'
import { deleteAccount, getAccounts } from '../services/api'
import { ACCOUNT_TYPE_LABELS, formatBRL } from '../utils'
import styles from './ListPage.module.css'

export default function AccountsPage() {
  const [accounts, setAccounts] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(true)

  async function load() {
    const res = await getAccounts()
    setAccounts(res.data)
  }

  useEffect(() => { load().finally(() => setLoading(false)) }, [])

  async function handleDelete(id) {
    if (!confirm('Remover esta conta? Todas as transações vinculadas serão bloqueadas.')) return
    try {
      await deleteAccount(id)
      load()
    } catch {
      alert('Não é possível remover uma conta com transações vinculadas.')
    }
  }

  return (
    <div>
      <PageHeader
        title="Contas"
        action={<Button onClick={() => setShowModal(true)}>+ Nova Conta</Button>}
      />

      {showModal && (
        <Modal title="Nova Conta" onClose={() => setShowModal(false)}>
          <AccountForm onSuccess={() => { setShowModal(false); load() }} />
        </Modal>
      )}

      {loading ? (
        <p className={styles.empty}>Carregando…</p>
      ) : accounts.length === 0 ? (
        <p className={styles.empty}>Nenhuma conta cadastrada.</p>
      ) : (
        <div className={styles.table}>
          <div className={`${styles.row} ${styles.head}`}>
            <span>Nome</span>
            <span>Tipo</span>
            <span>Saldo</span>
            <span />
          </div>
          {accounts.map((a) => (
            <div key={a.id} className={styles.row}>
              <span>{a.name}</span>
              <span className={styles.muted}>{ACCOUNT_TYPE_LABELS[a.account_type]}</span>
              <span className={styles.amount}>{formatBRL(a.balance)}</span>
              <span>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(a.id)}
                >
                  ✕
                </Button>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
