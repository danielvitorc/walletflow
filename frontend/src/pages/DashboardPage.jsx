import { useEffect, useState } from 'react'
import IncomeExpenseBarChart from '../components/charts/IncomeExpenseBarChart'
import ExpensePieChart from '../components/charts/ExpensePieChart'
import SummaryCard from '../components/ui/SummaryCard'
import { getDashboard } from '../services/api'
import styles from './DashboardPage.module.css'

const CARDS = [
  { key: 'free_balance',    title: 'Saldo Livre',          icon: '💰', accent: '#34d399' },
  { key: 'savings_total',   title: 'Reservas / Invest.',    icon: '🏦', accent: '#818cf8' },
  { key: 'current_bill',    title: 'Fatura Atual',          icon: '💳', accent: '#fbbf24' },
  { key: 'loans_receivable',title: 'A Receber (Emprest.)',  icon: '🤝', accent: '#60a5fa' },
]

export default function DashboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getDashboard()
      .then((res) => setData(res.data))
      .catch(() => setError('Não foi possível carregar o dashboard.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className={styles.state}>Carregando…</p>
  if (error)   return <p className={styles.state} style={{ color: '#f87171' }}>{error}</p>

  return (
    <div>
      <h1 className={styles.heading}>Dashboard</h1>

      {/* Cards */}
      <div className={styles.cards}>
        {CARDS.map(({ key, title, icon, accent }) => (
          <SummaryCard
            key={key}
            title={title}
            value={data.summary[key]}
            icon={icon}
            accent={accent}
          />
        ))}
      </div>

      {/* Gráficos */}
      <div className={styles.charts}>
        <div className={styles.chartBox}>
          <h2 className={styles.chartTitle}>Despesas por Categoria (mês atual)</h2>
          <ExpensePieChart data={data.pie_chart} />
        </div>
        <div className={styles.chartBox}>
          <h2 className={styles.chartTitle}>Receitas vs. Despesas (6 meses)</h2>
          <IncomeExpenseBarChart data={data.bar_chart} />
        </div>
      </div>
    </div>
  )
}
