import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getPublicMenus } from '../services/api.js'
import { formatRupiah } from '../utils/formatRupiah.js'

const MENU_CATEGORIES = ['Semua', 'Kopi', 'Non-Kopi', 'Snack', 'Makanan']

function CupIcon({ className = 'h-10 w-10' }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5V8Zm12 2h1a2 2 0 1 1 0 4h-1M8 3v2m4-2v2m4-2v2"
      />
    </svg>
  )
}

function MenuCard({ menu }) {
  const [failedImageUrl, setFailedImageUrl] = useState(null)
  const imageUrl = typeof menu.image_url === 'string' ? menu.image_url.trim() : ''
  const showImage = imageUrl !== '' && failedImageUrl !== imageUrl

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-border-default bg-surface-card">
      <div className="relative h-[112px] w-full bg-surface-subtle">
        {showImage ? (
          <img
            src={imageUrl}
            alt={menu.name}
            className="h-full w-full object-cover"
            onError={() => setFailedImageUrl(imageUrl)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-ink-secondary">
            <CupIcon className="h-9 w-9" />
          </div>
        )}
        {menu.is_favorite && (
          <span className="absolute left-2 top-2 rounded-[6px] bg-status-warning-bg px-2 py-1 text-[11px] font-semibold text-status-warning-text">
            ★ Favorit
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 px-3 pb-3 pt-2">
        <h3 className="text-sm font-semibold text-brand-primary">{menu.name}</h3>
        <p className="line-clamp-2 text-[11px] text-ink-secondary">
          {menu.description || ''}
        </p>
        <p className="mt-auto pt-1 text-[13px] font-bold tabular-nums text-brand-primary">
          {formatRupiah(menu.price)}
        </p>
      </div>
    </article>
  )
}

function MenuCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-xl border border-border-default bg-surface-card"
    >
      <div className="h-[112px] animate-pulse bg-surface-subtle" />
      <div className="flex flex-col gap-2 p-3">
        <div className="h-4 w-3/4 animate-pulse rounded bg-surface-subtle" />
        <div className="h-3 w-full animate-pulse rounded bg-surface-subtle" />
        <div className="h-3 w-2/3 animate-pulse rounded bg-surface-subtle" />
        <div className="mt-1 h-4 w-1/2 animate-pulse rounded bg-surface-subtle" />
      </div>
    </div>
  )
}

function KatalogPage() {
  const [menus, setMenus] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('Semua')
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let isCurrentRequest = true

    async function loadMenus() {
      setIsLoading(true)
      setError('')

      try {
        const response = await getPublicMenus()
        const fetchedMenus = Array.isArray(response?.data?.menus)
          ? response.data.menus
          : Array.isArray(response?.data)
            ? response.data
            : null

        if (response?.status !== 'success' || !Array.isArray(fetchedMenus)) {
          throw new Error(
            response?.message || 'Daftar menu tidak dapat dimuat dari server.'
          )
        }

        if (isCurrentRequest) {
          setMenus(fetchedMenus)
        }
      } catch (loadError) {
        if (isCurrentRequest) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Daftar menu tidak dapat dimuat. Pastikan server backend sudah menyala lalu coba lagi.'
          )
        }
      } finally {
        if (isCurrentRequest) {
          setIsLoading(false)
        }
      }
    }

    loadMenus()
    return () => {
      isCurrentRequest = false
    }
  }, [retryCount])

  const filteredMenus = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase('id')

    return menus.filter((menu) => {
      const matchesCategory =
        selectedCategory === 'Semua' || menu.category === selectedCategory

      const nameText = String(menu.name ?? '').toLocaleLowerCase('id')
      const descriptionText = String(menu.description ?? '').toLocaleLowerCase('id')

      const matchesSearch =
        normalizedQuery === '' ||
        nameText.includes(normalizedQuery) ||
        descriptionText.includes(normalizedQuery)

      return matchesCategory && matchesSearch
    })
  }, [menus, searchQuery, selectedCategory])

  function resetFilters() {
    setSelectedCategory('Semua')
    setSearchQuery('')
  }

  return (
    <div className="min-h-screen bg-surface-subtle font-sans text-ink-primary">
      <main className="mx-auto min-h-screen max-w-[430px] bg-surface-base pb-8">
        <header className="flex items-center justify-between px-4 pb-4 pt-6">
          <p className="text-[13px] font-bold tracking-[0.12em] text-brand-primary">
            WARKOP SELERASA
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-status-success-bg px-2.5 py-1 text-[11px] font-semibold text-status-success-text">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-status-success-dot"
            />
            Buka Sekarang
          </span>
        </header>

        <section
          aria-labelledby="hero-title"
          className="mx-4 flex min-h-[176px] items-center justify-between gap-3 rounded-2xl bg-surface-warm p-4"
        >
          <div className="flex min-w-0 flex-col items-start gap-3">
            <div>
              <p className="mb-1 text-[10px] font-medium uppercase tracking-[0.15em] text-ink-secondary">
                Teman santai setiap hari
              </p>
              <h1
                id="hero-title"
                className="font-serif text-[25px] leading-[29px] text-brand-primary"
              >
                Nikmatnya Ngopi, Lebih Selerasa
              </h1>
            </div>
            <Link
              to="/rekomendasi"
              className="inline-flex min-h-9 items-center rounded-[10px] bg-brand-primary px-3 text-xs font-semibold text-ink-on-dark transition-colors hover:bg-brand-hover"
            >
              ✨ Asisten Rekomendasi AI
            </Link>
          </div>
          <div
            aria-hidden="true"
            className="flex h-[104px] w-[76px] shrink-0 items-center justify-center rounded-xl bg-surface-base/60 text-brand-primary"
          >
            <CupIcon className="h-12 w-12" />
          </div>
        </section>

        <section aria-label="Filter menu" className="mt-5">
          <nav
            aria-label="Kategori menu"
            className="flex gap-2 overflow-x-auto px-4 pb-1"
          >
            {MENU_CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedCategory(category)}
                  className={`h-10 shrink-0 rounded-full border px-4 text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'border-brand-primary bg-brand-primary text-ink-on-dark'
                      : 'border-border-default bg-surface-card text-ink-secondary hover:bg-surface-base'
                  }`}
                >
                  {category}
                </button>
              )
            })}
          </nav>

          <div className="px-4 pt-3">
            <label htmlFor="menu-search" className="sr-only">
              Cari menu
            </label>
            <div className="relative">
              <svg
                aria-hidden="true"
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.75"
              >
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="m16 16 4 4" />
              </svg>
              <input
                id="menu-search"
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Cari menu..."
                className="h-[42px] w-full rounded-xl border border-border-default bg-surface-card pl-10 pr-3.5 text-[13px] text-ink-primary placeholder:text-ink-muted focus:border-brand-primary focus:outline-none"
              />
            </div>
          </div>
        </section>

        <section aria-labelledby="menu-heading" className="px-4 pt-5">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 id="menu-heading" className="text-lg font-bold text-ink-primary">
              Pilihan Menu
            </h2>
            {!isLoading && !error && (
              <span className="text-xs text-ink-muted">
                {filteredMenus.length} menu
              </span>
            )}
          </div>

          {isLoading && (
            <div
              aria-label="Memuat daftar menu"
              className="grid grid-cols-2 gap-3"
            >
              {Array.from({ length: 6 }, (_, index) => (
                <MenuCardSkeleton key={index} />
              ))}
            </div>
          )}

          {!isLoading && error && (
            <div
              role="alert"
              className="rounded-xl border border-status-danger-text/30 bg-status-danger-bg px-4 py-3 text-[13px] text-status-danger-text"
            >
              <p>{error}</p>
              <button
                type="button"
                onClick={() => setRetryCount((count) => count + 1)}
                className="mt-2 font-semibold underline underline-offset-2"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {!isLoading && !error && filteredMenus.length > 0 && (
            <div className="grid grid-cols-2 gap-3">
              {filteredMenus.map((menu) => (
                <MenuCard key={menu.id} menu={menu} />
              ))}
            </div>
          )}

          {!isLoading && !error && filteredMenus.length === 0 && (
            <div className="rounded-2xl border border-border-default bg-surface-card p-8 text-center">
              <div className="mb-3 flex justify-center text-ink-secondary">
                <CupIcon className="h-10 w-10" />
              </div>
              <h3 className="text-base font-bold text-ink-primary">
                Menu tidak ditemukan
              </h3>
              <p className="mt-1 text-[13px] text-ink-secondary">
                Coba kata kunci atau kategori lain.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 h-10 rounded-[10px] bg-brand-primary px-5 text-sm font-semibold text-ink-on-dark transition-colors hover:bg-brand-hover"
              >
                Tampilkan Semua Menu
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

export default KatalogPage
