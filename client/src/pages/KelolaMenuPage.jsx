
import { useEffect, useMemo, useState } from 'react'
import {
  createMenu,
  deleteMenu,
  getManageableMenus,
  updateMenu,
} from '../services/api.js'
import { MENU_CATEGORIES } from '../data/dummyMenus.js'
import KasirSidebar from '../components/kasir/KasirSidebar.jsx'
import MenuCard from '../components/kelola-menu/MenuCard.jsx'
import MenuFormModal from '../components/kelola-menu/MenuFormModal.jsx'
import DeleteMenuModal from '../components/kelola-menu/DeleteMenuModal.jsx'

function KelolaMenuPage() {
  const [menus, setMenus] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('Semua')
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingMenu, setEditingMenu] = useState(null)
  const [deletingMenu, setDeletingMenu] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)

  async function loadMenus() {
    try {
      setError('')
      const response = await getManageableMenus()
      setMenus(response.data)
    } catch (err) {
      setError(err.message || 'Gagal memuat menu.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadMenus()
  }, [])

  const filteredMenus = useMemo(() => {
    return menus.filter((menu) => {
      const matchesCategory =
        selectedCategory === 'Semua' || menu.category === selectedCategory
      const matchesSearch = menu.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase())

      return matchesCategory && matchesSearch
    })
  }, [menus, selectedCategory, searchQuery])

  function openCreateModal() {
    setEditingMenu(null)
    setIsFormOpen(true)
  }

  function openEditModal(menu) {
    setEditingMenu(menu)
    setIsFormOpen(true)
  }

  async function handleSaveMenu(formData) {
    setActionLoading(true)
    setError('')
    setSuccessMessage('')

    try {
      if (editingMenu) {
        await updateMenu(editingMenu.id, formData)
        setSuccessMessage('Menu berhasil diperbarui.')
      } else {
        await createMenu(formData)
        setSuccessMessage('Menu baru berhasil ditambahkan.')
      }

      setIsFormOpen(false)
      setEditingMenu(null)
      await loadMenus()
    } finally {
      setActionLoading(false)
    }
  }

  async function handleDeleteMenu() {
    if (!deletingMenu) return

    setActionLoading(true)
    setError('')
    setSuccessMessage('')

    try {
      await deleteMenu(deletingMenu.id)
      setDeletingMenu(null)
      setSuccessMessage('Menu berhasil dinonaktifkan.')
      await loadMenus()
    } catch (err) {
      setError(err.message || 'Gagal menghapus menu.')
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex bg-surface-base text-ink-primary font-sans">
      <KasirSidebar activeView="menu" waitingCount={0} />

      <main className="flex-1 min-w-0 p-6 xl:p-8 flex flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-default">
          <div>
            <p className="text-sm text-ink-muted">Manajemen Kedai</p>
            <h1 className="mt-1 font-serif text-3xl text-ink-primary">
              Katalog Menu Kedai
            </h1>
            <p className="mt-2 text-sm text-ink-secondary">
              Kelola daftar menu dan informasi produk kedai.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
          >
            + Menu Baru
          </button>
        </header>

        {successMessage && (
          <div
            role="status"
            className="mb-5 rounded-xl bg-status-success-bg px-4 py-3 text-sm text-status-success-text"
          >
            {successMessage}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl bg-status-danger-bg px-4 py-3 text-sm text-status-danger-text"
          >
            {error}
          </div>
        )}

        <section aria-label="Filter menu" className="mb-7 space-y-4">
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Cari nama menu..."
            aria-label="Cari nama menu"
            className="w-full rounded-xl border border-border-default bg-white px-4 py-3 text-sm text-ink-primary outline-none focus:border-brand-primary md:max-w-md"
          />

          <div className="flex flex-wrap gap-2">
            {MENU_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  selectedCategory === category
                    ? 'bg-brand-primary text-white'
                    : 'border border-border-default bg-white text-ink-secondary hover:bg-surface-subtle'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </section>

        {isLoading ? (
          <p className="py-12 text-center text-sm text-ink-muted">
            Memuat daftar menu...
          </p>
        ) : filteredMenus.length === 0 ? (
          <div className="rounded-2xl border border-border-default bg-white px-5 py-16 text-center">
            <h2 className="font-serif text-2xl text-ink-primary">
              Menu tidak ditemukan
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              Coba ubah kata pencarian atau kategori menu.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('')
                setSelectedCategory('Semua')
              }}
              className="mt-5 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-white hover:bg-brand-hover"
            >
              Tampilkan Semua Menu
            </button>
          </div>
        ) : (
          <section
            aria-label="Daftar menu"
            className="grid grid-cols-2 gap-4 xl:grid-cols-3"
          >
            {filteredMenus.map((menu) => (
              <MenuCard
                key={menu.id}
                menu={menu}
                onEdit={openEditModal}
                onDelete={setDeletingMenu}
              />
            ))}
          </section>
        )}
      </main>

      <MenuFormModal
        isOpen={isFormOpen}
        menu={editingMenu}
        isSubmitting={actionLoading}
        onClose={() => {
          if (!actionLoading) setIsFormOpen(false)
        }}
        onSubmit={handleSaveMenu}
      />

      <DeleteMenuModal
        menu={deletingMenu}
        isSubmitting={actionLoading}
        onClose={() => {
          if (!actionLoading) setDeletingMenu(null)
        }}
        onConfirm={handleDeleteMenu}
      />
    </div>
  )
}

export default KelolaMenuPage
