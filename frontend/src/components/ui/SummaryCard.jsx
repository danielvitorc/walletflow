import { formatBRL } from '../../utils'
import styles from './SummaryCard.module.css'

export default function SummaryCard({ title, value, accent, icon }) {
  return (
    <div className={styles.card} style={{ '--accent': accent }}>
      <span className={styles.icon}>{icon}</span>
      <p className={styles.title}>{title}</p>
      <p className={styles.value}>{formatBRL(value ?? 0)}</p>
    </div>
  )
}
