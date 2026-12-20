import { useEffect, useState } from 'react'
import CreditCardForm from '../components/forms/CreditCardForm'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import PageHeader from '../components/ui/PageHeader'
import { deleteCreditCard, getCreditCards } from '../services/api'
import { formatBRL } from '../utils'
import styles from './ListPage.module.css'

export default function CreditCardsPage() {
  const [cards, setCards] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(true)

  async function load() {
    const res = await getCreditCards()
    setCards(res.data)
  }

  useEffect(() => { load().finally(() => setLoading(false)) }, [])

  async function handleDelete(id) {
    if (!confirm('Remover este cartão?')) return
    try {
      await deleteCreditCard(id)
      load()
    } catch {
      alert('Não é possível remover um cartão com transações vinculadas.')
    }
  }

  return (
    <div>
      <PageHeader
        title="Cartões de Crédito"
        action={<Button onClick={() => setShowModal(true)}>+ Novo Cartão</Button>}
      />

      {showModal && (
        <Modal title="Novo Cartão" onClose={() => setShowModal(false)}>
          <CreditCardForm onSuccess={() => { setShowModal(false); load() }} />
        </Modal>
      )}

      {loading ? (
        <p className={styles.empty}>Carregando…</p>
      ) : cards.length === 0 ? (
        <p className={styles.empty}>Nenhum cartão cadastrado.</p>
      ) : (
        <div className={styles.table}>
          <div className={`${styles.row} ${styles.head}`}>
            <span>Nome</span>
            <span>Limite</span>
            <span>Fatura Atual</span>
            <span>Fecha / Vence</span>
            <span />
          </div>
          {cards.map((c) => (
            <div key={c.id} className={styles.row}>
              <span>{c.name}</span>
              <span className={styles.muted}>{formatBRL(c.limit)}</span>
              <span className={styles.amount}>{formatBRL(c.current_bill)}</span>
              <span className={styles.muted}>
                dia {c.closing_day} / dia {c.due_day}
              </span>
              <span>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(c.id)}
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
