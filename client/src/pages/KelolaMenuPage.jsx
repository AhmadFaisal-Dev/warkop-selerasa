import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  createMenu,
  deleteMenu,
  getManageableMenus,
  updateMenu,
} from '../services/api.js'
import KasirSidebar from '../components/kasir/KasirSidebar.jsx'
import MenuCard from '../components/kelola-menu/MenuCard.jsx'
import MenuFormModal from '../components/kelola-menu/MenuFormModal.jsx'
import DeleteMenuModal from '../components/kelola-menu/DeleteMenuModal.jsx'

const MENU_CATEGORIES = ['Semua', 'Kopi', 'Non-Kopi', 'Snack', 'Makanan']

function extractMenusList(response) {
  if (Array.isArray(response?.data?.menus)) {
    return response.data.menus
  }
  if (Array.isArray(response?.data)) {
    return response.data
  }
  return null
}

function MenuCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl border border-border-default bg-surface-card"
    >
      <div className="h-48 w-full animate-pulse bg-surface-subtle" />
      <div className="space-y-3 p-4">
        <div className="h-6 w-20 animate-pulse rounded-full bg-surface-subtle" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-surface-subtle" />
        <div className="space-y-2">
          <div className="h-4 w-full animate-pulse rounded bg-surface-subtle" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-surface-subtle" />
        </div>
        <div className="flex items-center justify-between pt-2">
          <div className="h-5 w-24 animate-pulse rounded bg-surface-subtle" />
          <div className="flex gap-2">
            <div className="h-9 w-14 animate-pulse rounded-lg bg-surface-subtle" />
            <div className="h-9 w-16 animate-pulse rounded-lg bg-surface-subtle" />
          </div>
        </div>
      </div>
    </div>
  )
}

function KelolaMenuPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const [menus, setMenus] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('Semua')
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingMenu, setEditingMenu] = useState(null)
  const [deletingMenu, setDeletingMenu] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)

  const redirectIfUnauthorized = useCallback(
    (err) => {
      if (err?.status === 401) {
        navigate('/login', { replace: true, state: { from: location } })
        return true
      }
      return false
    },
    [location, navigate]
  )

  useEffect(() => {
    let isCurrentRequest = true

    async function fetchInitialMenus() {
      setIsLoading(true)
      setError('')

      try {
        const response = await getManageableMenus()
        const fetchedMenus = extractMenusList(response)

        if (response?.status !== 'success' || !Array.isArray(fetchedMenus)) {
          throw new Error(
            response?.message || 'Daftar menu pengelolaan gagal dimuat.'
          )
        }

        if (isCurrentRequest) {
          setMenus(fetchedMenus)
        }
      } catch (err) {
        if (!isCurrentRequest) return
        if (redirectIfUnauthorized(err)) return

        setError(
          err instanceof Error && err.message
            ? err.message
            : 'Gagal memuat daftar menu dari server.'
        )
      } finally {
        if (isCurrentRequest) {
          setIsLoading(false)
        }
      }
    }

    fetchInitialMenus()

    return () => {
      isCurrentRequest = false
    }
  }, [redirectIfUnauthorized, retryCount])

  async function syncMenusFromServer() {
    const response = await getManageableMenus()
    const fetchedMenus = extractMenusList(response)

    if (response?.status !== 'success' || !Array.isArray(fetchedMenus)) {
      throw new Error(
        response?.message || 'Gagal menyegarkan daftar menu terbaru.'
      )
    }

    setMenus(fetchedMenus)
  }

  const filteredMenus = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase('id')

    return menus.filter((menu) => {
      const matchesCategory =
        selectedCategory === 'Semua' || menu.category === selectedCategory

      const nameText = String(menu.name ?? '').toLocaleLowerCase('id')
      const descriptionText = String(
        menu.description ?? ''
      ).toLocaleLowerCase('id')

      const matchesSearch =
        normalizedQuery === '' ||
        nameText.includes(normalizedQuery) ||
        descriptionText.includes(normalizedQuery)

      return matchesCategory && matchesSearch
    })
  }, [menus, selectedCategory, searchQuery])

  function handleRetry() {
    setSuccessMessage('')
    setRetryCount((count) => count + 1)
  }

  function openCreateModal() {
    setSuccessMessage('')
    setEditingMenu(null)
    setIsFormOpen(true)
  }

  function openEditModal(menu) {
    setSuccessMessage('')
    setEditingMenu(menu)
    setIsFormOpen(true)
  }

  const closeFormModal = useCallback(() => {
    if (!actionLoading) {
      setIsFormOpen(false)
      setEditingMenu(null)
    }
  }, [actionLoading])

  const closeDeleteModal = useCallback(() => {
    if (!actionLoading) {
      setDeletingMenu(null)
    }
  }, [actionLoading])

  async function handleSaveMenu(formData) {
    setActionLoading(true)
    setError('')
    setSuccessMessage('')

    try {
      let response
      if (editingMenu) {
        response = await updateMenu(editingMenu.id, formData)
      } else {
        response = await createMenu(formData)
      }

      await syncMenusFromServer()
      setIsFormOpen(false)
      setEditingMenu(null)
      setSuccessMessage(
        response?.message ||
          (editingMenu
            ? 'Menu berhasil diperbarui.'
            : 'Menu baru berhasil ditambahkan.')
      )
    } catch (err) {
      if (redirectIfUnauthorized(err)) return
      throw err
    } finally {
      setActionLoading(false)
    }
  }

  async function handleDeleteMenu() {
    if (!deletingMenu || actionLoading) return

    setActionLoading(true)
    setError('')
    setSuccessMessage('')

    try {
      const response = await deleteMenu(deletingMenu.id)
      setDeletingMenu(null)
      await syncMenusFromServer()
      setSuccessMessage(response?.message || 'Menu berhasil dihapus.')
    } catch (err) {
      if (redirectIfUnauthorized(err)) return
      setDeletingMenu(null)
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Gagal menghapus menu.'
      )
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
            disabled={actionLoading}
            onClick={openCreateModal}
            className="rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-ink-on-dark transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            + Menu Baru
          </button>
        </header>

        {successMessage && (
          <div
            role="status"
            className="rounded-xl border border-status-success-text/20 bg-status-success-bg px-4 py-3 text-sm font-medium text-status-success-text"
          >
            {successMessage}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-status-danger-text/30 bg-status-danger-bg px-4 py-3 text-sm text-status-danger-text"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={handleRetry}
              className="shrink-0 font-semibold underline underline-offset-2"
            >
              Coba Lagi
            </button>
          </div>
        )}

        <section aria-label="Filter menu" className="space-y-4">
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Cari nama menu..."
            aria-label="Cari nama menu"
            className="w-full rounded-xl border border-border-default bg-surface-card px-4 py-3 text-sm text-ink-primary placeholder:text-ink-muted outline-none focus:border-brand-primary md:max-w-md"
          />

          <div className="flex flex-wrap gap-2">
            {MENU_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  selectedCategory === category
                    ? 'bg-brand-primary text-ink-on-dark'
                    : 'border border-border-default bg-surface-card text-ink-secondary hover:bg-surface-subtle'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </section>

        {isLoading ? (
          <section
            aria-label="Memuat daftar menu"
            className="grid grid-cols-2 gap-4 xl:grid-cols-3"
          >
            {Array.from({ length: 6 }, (_, index) => (
              <MenuCardSkeleton key={index} />
            ))}
          </section>
        ) : !error || menus.length > 0 ? (
          filteredMenus.length === 0 ? (
            <div className="rounded-2xl border border-border-default bg-surface-card px-5 py-16 text-center">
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
                className="mt-5 rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-ink-on-dark transition-colors hover:bg-brand-hover"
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
                  onDelete={(targetMenu) => {
                    setSuccessMessage('')
                    setDeletingMenu(targetMenu)
                  }}
                />
              ))}
            </section>
          )
        ) : null}
      </main>

      <MenuFormModal
        key={isFormOpen ? (editingMenu?.id ?? 'create') : 'closed'}
        isOpen={isFormOpen}
        menu={editingMenu}
        isSubmitting={actionLoading}
        onClose={closeFormModal}
        onSubmit={handleSaveMenu}
      />

      <DeleteMenuModal
        isOpen={Boolean(deletingMenu)}
        menu={deletingMenu}
        isSubmitting={actionLoading}
        onClose={closeDeleteModal}
        onConfirm={handleDeleteMenu}
      />
    </div>
  )
}

export default KelolaMenuPage
