import { ArcElement, Chart as ChartJS, Legend, Tooltip } from 'chart.js'
import { Doughnut } from 'react-chartjs-2'

ChartJS.register(ArcElement, Tooltip, Legend)

export default function ExpensePieChart({ data }) {
  if (!data.length) {
    return (
      <p style={{ color: '#64748b', textAlign: 'center', paddingTop: '2rem' }}>
        Nenhuma despesa categorizada neste mês.
      </p>
    )
  }

  const chartData = {
    labels: data.map((d) => d.category_name),
    datasets: [
      {
        data: data.map((d) => Number(d.total)),
        backgroundColor: data.map((d) => d.color),
        borderWidth: 2,
        borderColor: '#1e293b',
      },
    ],
  }

  const options = {
    plugins: {
      legend: {
        position: 'right',
        labels: { color: '#94a3b8', boxWidth: 14, padding: 12, font: { size: 12 } },
      },
      tooltip: {
        callbacks: {
          label: (ctx) =>
            ` ${ctx.label}: R$ ${Number(ctx.raw).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
        },
      },
    },
    cutout: '62%',
  }

  return <Doughnut data={chartData} options={options} />
}
