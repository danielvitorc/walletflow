import { useEffect, useState } from 'react'
import { createTransaction } from '../../services/api'
import Button from '../ui/Button'
import styles from './Form.module.css'

const TYPES = [
  { value: 'INCOME',         label: 'Receita' },
  { value: 'EXPENSE',        label: 'Despesa' },
  { value: 'CREDIT_EXPENSE', label: 'Compra no Cartão' },
  { value: 'TRANSFER',       label: 'Transferência' },
]

const today = () => new Date().toISOString().slice(0, 10)

export default function TransactionForm({ accounts, creditCards, categories, onSuccess }) {
  const [form, setForm] = useState({
    transaction_type: 'EXPENSE',
    description: '',
    amount: '',
    date: today(),
    account: '',
    destination_account: '',
    credit_card: '',
    category: '',
    notes: '',
  })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const t = form.transaction_type

  function set(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      // Monta payload apenas com campos relevantes ao tipo
      const payload = {
        transaction_type: t,
        description: form.description,
        amount: form.amount,
        date: form.date,
        notes: form.notes,
        category: form.category || null,
      }
      if (t !== 'CREDIT_EXPENSE') payload.account = form.account || null
      if (t === 'TRANSFER')       payload.destination_account = form.destination_account || null
      if (t === 'CREDIT_EXPENSE') payload.credit_card = form.credit_card || null

      await createTransaction(payload)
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
        Tipo
        <select className={styles.input} value={t} onChange={(e) => set('transaction_type', e.target.value)}>
          {TYPES.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>

      <label className={styles.label}>
        Descrição
        <input
          className={styles.input}
          required
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder="Ex.: Supermercado"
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
            placeholder="0,00"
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

      {/* Conta de origem — para todos exceto CREDIT_EXPENSE */}
      {t !== 'CREDIT_EXPENSE' && (
        <label className={styles.label}>
          {t === 'TRANSFER' ? 'Conta de Origem' : 'Conta'}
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
      )}

      {/* Conta destino — somente TRANSFER */}
      {t === 'TRANSFER' && (
        <label className={styles.label}>
          Conta de Destino
          <select
            className={styles.input}
            required
            value={form.destination_account}
            onChange={(e) => set('destination_account', e.target.value)}
          >
            <option value="">Selecione...</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </label>
      )}

      {/* Cartão — somente CREDIT_EXPENSE */}
      {t === 'CREDIT_EXPENSE' && (
        <label className={styles.label}>
          Cartão de Crédito
          <select
            className={styles.input}
            required
            value={form.credit_card}
            onChange={(e) => set('credit_card', e.target.value)}
          >
            <option value="">Selecione...</option>
            {creditCards.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
      )}

      {/* Categoria — não aparece em TRANSFER */}
      {t !== 'TRANSFER' && (
        <label className={styles.label}>
          Categoria
          <select
            className={styles.input}
            value={form.category}
            onChange={(e) => set('category', e.target.value)}
          >
            <option value="">Sem categoria</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
      )}

      <label className={styles.label}>
        Observações
        <textarea
          className={styles.input}
          rows={2}
          value={form.notes}
          onChange={(e) => set('notes', e.target.value)}
          placeholder="Opcional"
        />
      </label>

      <Button type="submit" disabled={loading}>
        {loading ? 'Salvando…' : 'Salvar'}
      </Button>
    </form>
  )
}
