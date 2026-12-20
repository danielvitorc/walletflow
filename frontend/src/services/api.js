import axios from 'axios'

// A URL base lê a variável de ambiente injetada pelo Compose.
// VITE_ é o prefixo obrigatório para o Vite expor vars ao browser.
// Fallback para localhost em caso de execução fora do Docker.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' },
})

export default api

// --- Accounts ------------------------------------------------------------
export const getAccounts    = ()       => api.get('/accounts/')
export const createAccount  = (data)   => api.post('/accounts/', data)
export const updateAccount  = (id, data) => api.patch(`/accounts/${id}/`, data)
export const deleteAccount  = (id)     => api.delete(`/accounts/${id}/`)

// --- Credit Cards --------------------------------------------------------
export const getCreditCards   = ()       => api.get('/credit-cards/')
export const createCreditCard = (data)   => api.post('/credit-cards/', data)
export const updateCreditCard = (id, data) => api.patch(`/credit-cards/${id}/`, data)
export const deleteCreditCard = (id)     => api.delete(`/credit-cards/${id}/`)

// --- Categories ----------------------------------------------------------
export const getCategories   = ()       => api.get('/categories/')
export const createCategory  = (data)   => api.post('/categories/', data)
export const updateCategory  = (id, data) => api.patch(`/categories/${id}/`, data)
export const deleteCategory  = (id)     => api.delete(`/categories/${id}/`)

// --- Transactions --------------------------------------------------------
export const getTransactions   = ()       => api.get('/transactions/')
export const createTransaction = (data)   => api.post('/transactions/', data)
export const deleteTransaction = (id)     => api.delete(`/transactions/${id}/`)

// --- Loans ---------------------------------------------------------------
export const getLoans   = ()           => api.get('/loans/')
export const createLoan = (data)       => api.post('/loans/', data)
export const updateLoan = (id, data)   => api.patch(`/loans/${id}/`, data)
export const deleteLoan = (id)         => api.delete(`/loans/${id}/`)

// --- Dashboard -----------------------------------------------------------
export const getDashboard = () => api.get('/dashboard/')
