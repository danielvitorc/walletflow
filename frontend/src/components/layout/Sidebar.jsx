import { NavLink } from 'react-router-dom'
import styles from './Sidebar.module.css'

const links = [
  { to: '/',             label: 'Dashboard',     icon: '◈' },
  { to: '/transactions', label: 'Transações',    icon: '↕' },
  { to: '/accounts',     label: 'Contas',        icon: '🏦' },
  { to: '/credit-cards', label: 'Cartões',       icon: '💳' },
  { to: '/loans',        label: 'Empréstimos',   icon: '🤝' },
  { to: '/categories',   label: 'Categorias',    icon: '🏷️' },
]

export default function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.logo}>💸</span>
        <span className={styles.name}>WalletFlow</span>
      </div>

      <nav className={styles.nav}>
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `${styles.link} ${isActive ? styles.active : ''}`
            }
          >
            <span className={styles.icon}>{icon}</span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
