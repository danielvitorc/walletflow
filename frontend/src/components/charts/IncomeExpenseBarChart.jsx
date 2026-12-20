import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js'
import { Bar } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

const MONTH_LABELS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
                      'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

function periodLabel(period) {
  const [, m] = period.split('-')
  return MONTH_LABELS[parseInt(m) - 1]
}

export default function IncomeExpenseBarChart({ data }) {
  if (!data.length) {
    return (
      <p style={{ color: '#64748b', textAlign: 'center', paddingTop: '2rem' }}>
        Sem dados nos últimos 6 meses.
      </p>
    )
  }

  const chartData = {
    labels: data.map((d) => periodLabel(d.period)),
    datasets: [
      {
        label: 'Receitas',
        data: data.map((d) => Number(d.income)),
        backgroundColor: '#34d399',
        borderRadius: 6,
      },
      {
        label: 'Despesas',
        data: data.map((d) => Number(d.expense)),
        backgroundColor: '#f87171',
        borderRadius: 6,
      },
    ],
  }

  const options = {
    plugins: {
      legend: {
        labels: { color: '#94a3b8', boxWidth: 14, font: { size: 12 } },
      },
      tooltip: {
        callbacks: {
          label: (ctx) =>
            ` ${ctx.dataset.label}: R$ ${Number(ctx.raw).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
        },
      },
    },
    scales: {
      x: { ticks: { color: '#64748b' }, grid: { color: '#1e293b' } },
      y: {
        ticks: {
          color: '#64748b',
          callback: (v) => `R$ ${v.toLocaleString('pt-BR')}`,
        },
        grid: { color: '#1e293b' },
      },
    },
    responsive: true,
    maintainAspectRatio: false,
  }

  return (
    <div style={{ height: '280px' }}>
      <Bar data={chartData} options={options} />
    </div>
  )
}
