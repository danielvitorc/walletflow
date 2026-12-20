import { Route, BrowserRouter as Router, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout'
import AccountsPage from './pages/AccountsPage'
import CategoriesPage from './pages/CategoriesPage'
import CreditCardsPage from './pages/CreditCardsPage'
import DashboardPage from './pages/DashboardPage'
import LoansPage from './pages/LoansPage'
import TransactionsPage from './pages/TransactionsPage'

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route index          element={<DashboardPage />} />
          <Route path="transactions" element={<TransactionsPage />} />
          <Route path="accounts"     element={<AccountsPage />} />
          <Route path="credit-cards" element={<CreditCardsPage />} />
          <Route path="loans"        element={<LoansPage />} />
          <Route path="categories"   element={<CategoriesPage />} />
        </Route>
      </Routes>
    </Router>
  )
}
