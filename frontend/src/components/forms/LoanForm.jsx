import { useState } from 'react'
import { createLoan } from '../../services/api'
import Button from '../ui/Button'
import styles from './Form.module.css'

const today = () => new Date().toISOString().slice(0, 10)

export default function LoanForm({ accounts, onSuccess }) {
  const [form, setForm] = useState({
    borrower: '',
    amount: '',
    account: '',
    date: today(),
    due_date: '',
    notes: '',
  })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  function set(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await createLoan({
        ...form,
        due_date: form.due_date || null,
      })
      onSuccess()
    } catch (err) {
      const data = err.response?.data
      setError(typeof data === 'object' ? JSON.stringify(data) : String(data))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      {error && <p className={styles.error}>{error}</p>}

      <label className={styles.label}>
        Devedor
        <input
          className={styles.input}
          required
          value={form.borrower}
          onChange={(e) => set('borrower', e.target.value)}
          placeholder="Nome da pessoa"
        />
      </label>

      <div className={styles.row}>
        <label className={styles.label}>
          Valor (R$)
          <input
            className={styles.input}
            type="number"
            step="0.01"
            min="0.01"
            required
            value={form.amount}
            onChange={(e) => set('amount', e.target.value)}
          />
        </label>
        <label className={styles.label}>
          Data
          <input
            className={styles.input}
            type="date"
            required
            value={form.date}
            onChange={(e) => set('date', e.target.value)}
          />
        </label>
      </div>

      <label className={styles.label}>
        Conta de Origem
        <select
          className={styles.input}
          required
          value={form.account}
          onChange={(e) => set('account', e.target.value)}
        >
          <option value="">Selecione...</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
      </label>

      <label className={styles.label}>
        Vencimento (opcional)
        <input
          className={styles.input}
          type="date"
          value={form.due_date}
          onChange={(e) => set('due_date', e.target.value)}
        />
      </label>

      <label className={styles.label}>
        Observações
        <textarea
          className={styles.input}
          rows={2}
          value={form.notes}
          onChange={(e) => set('notes', e.target.value)}
        />
      </label>

      <Button type="submit" disabled={loading}>
        {loading ? 'Salvando…' : 'Registrar Empréstimo'}
      </Button>
    </form>
  )
}
