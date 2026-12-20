import { useEffect, useState } from 'react'
import CategoryForm from '../components/forms/CategoryForm'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import PageHeader from '../components/ui/PageHeader'
import { deleteCategory, getCategories } from '../services/api'
import styles from './ListPage.module.css'

export default function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(true)

  async function load() {
    const res = await getCategories()
    setCategories(res.data)
  }

  useEffect(() => { load().finally(() => setLoading(false)) }, [])

  async function handleDelete(id) {
    if (!confirm('Remover esta categoria?')) return
    await deleteCategory(id)
    load()
  }

  return (
    <div>
      <PageHeader
        title="Categorias"
        action={<Button onClick={() => setShowModal(true)}>+ Nova Categoria</Button>}
      />

      {showModal && (
        <Modal title="Nova Categoria" onClose={() => setShowModal(false)}>
          <CategoryForm onSuccess={() => { setShowModal(false); load() }} />
        </Modal>
      )}

      {loading ? (
        <p className={styles.empty}>Carregando…</p>
      ) : categories.length === 0 ? (
        <p className={styles.empty}>Nenhuma categoria cadastrada.</p>
      ) : (
        <div className={styles.table}>
          <div className={`${styles.row} ${styles.head}`}>
            <span>Cor</span>
            <span>Nome</span>
            <span>Tipo</span>
            <span />
          </div>
          {categories.map((c) => (
            <div key={c.id} className={styles.row}>
              <span>
                <span
                  style={{
                    display: 'inline-block',
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    background: c.color,
                  }}
                />
              </span>
              <span>{c.name}</span>
              <span className={styles.muted}>
                {c.category_type === 'INCOME' ? 'Receita' : 'Despesa'}
              </span>
              <span>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(c.id)}
                >
                  ✕
                </Button>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
