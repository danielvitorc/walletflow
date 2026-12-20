import { useState } from 'react'
import { createCreditCard } from '../../services/api'
import Button from '../ui/Button'
import styles from './Form.module.css'

export default function CreditCardForm({ onSuccess }) {
  const [form, setForm] = useState({ name: '', limit: '', closing_day: '', due_day: '' })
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
      await createCreditCard(form)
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
        Nome do Cartão
        <input
          className={styles.input}
          required
          value={form.name}
          onChange={(e) => set('name', e.target.value)}
          placeholder="Ex.: Nubank Roxinho"
        />
      </label>

      <label className={styles.label}>
        Limite (R$)
        <input
          className={styles.input}
          type="number"
          step="0.01"
          min="0"
          required
          value={form.limit}
          onChange={(e) => set('limit', e.target.value)}
        />
      </label>

      <div className={styles.row}>
        <label className={styles.label}>
          Dia de Fechamento
          <input
            className={styles.input}
            type="number"
            min="1"
            max="31"
            required
            value={form.closing_day}
            onChange={(e) => set('closing_day', e.target.value)}
            placeholder="ex.: 25"
          />
        </label>
        <label className={styles.label}>
          Dia de Vencimento
          <input
            className={styles.input}
            type="number"
            min="1"
            max="31"
            required
            value={form.due_day}
            onChange={(e) => set('due_day', e.target.value)}
            placeholder="ex.: 5"
          />
        </label>
      </div>

      <Button type="submit" disabled={loading}>
        {loading ? 'Salvando…' : 'Criar Cartão'}
      </Button>
    </form>
  )
}
