import { useState } from 'react'
import { createAccount } from '../../services/api'
import Button from '../ui/Button'
import styles from './Form.module.css'

const TYPES = [
  { value: 'CHECKING',   label: 'Conta Corrente' },
  { value: 'CASH',       label: 'Dinheiro' },
  { value: 'SAVINGS',    label: 'Caixinha / Reserva' },
  { value: 'INVESTMENT', label: 'Investimentos' },
]

export default function AccountForm({ onSuccess }) {
  const [form, setForm] = useState({ name: '', account_type: 'CHECKING', balance: '0' })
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
      await createAccount(form)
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
        Nome
        <input
          className={styles.input}
          required
          value={form.name}
          onChange={(e) => set('name', e.target.value)}
          placeholder="Ex.: Conta Nubank"
        />
      </label>

      <label className={styles.label}>
        Tipo
        <select
          className={styles.input}
          value={form.account_type}
          onChange={(e) => set('account_type', e.target.value)}
        >
          {TYPES.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>

      <label className={styles.label}>
        Saldo Inicial (R$)
        <input
          className={styles.input}
          type="number"
          step="0.01"
          value={form.balance}
          onChange={(e) => set('balance', e.target.value)}
        />
      </label>

      <Button type="submit" disabled={loading}>
        {loading ? 'Salvando…' : 'Criar Conta'}
      </Button>
    </form>
  )
}
