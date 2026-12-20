import { useState } from 'react'
import { createCategory } from '../../services/api'
import Button from '../ui/Button'
import styles from './Form.module.css'

const PRESET_COLORS = [
  '#818cf8', '#f472b6', '#34d399', '#fbbf24',
  '#60a5fa', '#a78bfa', '#f87171', '#2dd4bf',
]

export default function CategoryForm({ onSuccess }) {
  const [form, setForm] = useState({ name: '', category_type: 'EXPENSE', color: '#818cf8' })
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
      await createCategory(form)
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
          placeholder="Ex.: Alimentação"
        />
      </label>

      <label className={styles.label}>
        Tipo
        <select
          className={styles.input}
          value={form.category_type}
          onChange={(e) => set('category_type', e.target.value)}
        >
          <option value="EXPENSE">Despesa</option>
          <option value="INCOME">Receita</option>
        </select>
      </label>

      <label className={styles.label}>
        Cor no gráfico
        <div className={styles.colorRow}>
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              className={`${styles.colorDot} ${form.color === c ? styles.colorSelected : ''}`}
              style={{ background: c }}
              onClick={() => set('color', c)}
            />
          ))}
          <input
            type="color"
            value={form.color}
            onChange={(e) => set('color', e.target.value)}
            className={styles.colorPicker}
          />
        </div>
      </label>

      <Button type="submit" disabled={loading}>
        {loading ? 'Salvando…' : 'Criar Categoria'}
      </Button>
    </form>
  )
}
