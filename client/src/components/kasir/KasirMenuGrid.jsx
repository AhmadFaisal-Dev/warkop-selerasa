import { useState } from 'react'
import { formatRupiah } from '../../utils/formatRupiah.js'

function KasirMenuGrid({
  menus,
  categories,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onResetFilters,
  cartQuantityById,
  onAddMenu,
}) {
  const [failedImages, setFailedImages] = useState({})

  const handleImageError = (menuId) => {
    setFailedImages((prev) => ({ ...prev, [menuId]: true }))
  }

  return (
    <section aria-labelledby="katalog-kasir-heading" className="flex flex-col gap-5">
      <h2 id="katalog-kasir-heading" className="sr-only">
        Katalog Menu Kasir
      </h2>

      {/* Baris Pencarian & Filter Kategori */}
      <div className="flex flex-col gap-3">
        <div className="relative">
          <label htmlFor="kasir-search-menu" className="sr-only">
            Cari menu kedai
          </label>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            id="kasir-search-menu"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Cari nama menu atau deskripsi..."
            className="w-full h-[42px] rounded-xl bg-surface-card border border-border-default pl-10 pr-3.5 text-[13px] text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-brand-primary"
          />
        </div>

        <nav
          aria-label="Filter Kategori Menu"
          className="flex flex-wrap items-center gap-2"
        >
          {categories.map((category) => {
            const isActive = selectedCategory === category
            return (
              <button
                key={category}
                type="button"
                onClick={() => onSelectCategory(category)}
                aria-pressed={isActive}
                className={`h-9 px-4 rounded-full text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-brand-primary text-ink-on-dark'
                    : 'bg-surface-card border border-border-default text-ink-secondary hover:bg-surface-subtle'
                }`}
              >
                {category}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Grid Menu atau Empty State */}
      {menus.length === 0 ? (
        <div className="bg-surface-card border border-border-default rounded-2xl p-8 text-center flex flex-col items-center gap-3">
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="text-ink-secondary"
          >
            <path d="M17 8h1a4 4 0 0 1 0 8h-1" />
            <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
            <line x1="6" y1="2" x2="6" y2="4" />
            <line x1="10" y1="2" x2="10" y2="4" />
            <line x1="14" y1="2" x2="14" y2="4" />
          </svg>
          <h3 className="text-base font-bold text-ink-primary">
            Menu tidak ditemukan
          </h3>
          <p className="text-[13px] text-ink-secondary max-w-sm">
            Tidak ada menu yang cocok dengan kata kunci atau kategori yang dipilih.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-1 h-10 px-5 rounded-[10px] bg-brand-primary hover:bg-brand-hover text-ink-on-dark text-sm font-semibold transition-colors"
          >
            Tampilkan Semua Menu
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
          {menus.map((menu) => {
            const qtyInCart = cartQuantityById[menu.id] || 0
            const showImage = Boolean(menu.image_url) && !failedImages[menu.id]
            const isUnavailable = !menu.is_available

            return (
              <article
                key={menu.id}
                className={`bg-surface-card border border-border-default rounded-2xl overflow-hidden flex flex-col ${
                  isUnavailable ? 'opacity-75' : ''
                }`}
              >
                {/* Area Foto / Placeholder Fallback */}
                <div className="relative w-full h-28 bg-surface-subtle flex items-center justify-center overflow-hidden">
                  {showImage ? (
                    <img
                      src={menu.image_url}
                      alt={menu.name}
                      onError={() => handleImageError(menu.id)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <svg
                      width="32"
                      height="32"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="text-ink-muted"
                    >
                      <path d="M17 8h1a4 4 0 0 1 0 8h-1" />
                      <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
                      <line x1="6" y1="2" x2="6" y2="4" />
                      <line x1="10" y1="2" x2="10" y2="4" />
                      <line x1="14" y1="2" x2="14" y2="4" />
                    </svg>
                  )}

                  {menu.is_favorite && (
                    <span className="absolute top-2.5 left-2.5 px-2 py-1 rounded-[6px] bg-status-warning-bg text-status-warning-text text-[11px] font-semibold">
                      ★ Favorit
                    </span>
                  )}

                  {isUnavailable && (
                    <span className="absolute top-2.5 right-2.5 px-2 py-1 rounded-[6px] bg-status-danger-bg text-status-danger-text text-[11px] font-semibold">
                      Habis
                    </span>
                  )}
                </div>

                {/* Konten Kartu */}
                <div className="p-4 flex flex-col gap-2 flex-1">
                  <span className="bg-surface-subtle text-ink-secondary text-[11px] font-semibold px-2 py-0.5 rounded-[6px] w-fit">
                    {menu.category}
                  </span>

                  <h3 className="text-base font-bold text-ink-primary leading-snug">
                    {menu.name}
                  </h3>

                  <p className="text-[13px] text-ink-secondary line-clamp-2 flex-1">
                    {menu.description}
                  </p>

                  <footer className="flex items-center justify-between gap-2 pt-2 border-t border-border-default">
                    <span className="text-base font-bold text-brand-primary tabular-nums">
                      {formatRupiah(menu.price)}
                    </span>

                    {isUnavailable ? (
                      <button
                        type="button"
                        disabled
                        className="h-[34px] px-3 rounded-lg bg-surface-subtle text-ink-muted text-xs font-semibold whitespace-nowrap opacity-50 cursor-not-allowed"
                      >
                        Habis
                      </button>
                    ) : qtyInCart > 0 ? (
                      <button
                        type="button"
                        onClick={() => onAddMenu(menu)}
                        aria-label={`Tambah lagi ${menu.name}, saat ini ${qtyInCart} di keranjang`}
                        className="h-[34px] px-3 rounded-lg bg-surface-subtle hover:bg-surface-warm text-brand-primary text-xs font-semibold whitespace-nowrap tabular-nums transition-colors"
                      >
                        ✓ Ditambah ({qtyInCart})
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddMenu(menu)}
                        aria-label={`Tambahkan ${menu.name} ke keranjang`}
                        className="h-[34px] px-3 rounded-lg bg-surface-card border border-brand-primary text-brand-primary hover:bg-surface-base text-xs font-semibold whitespace-nowrap transition-colors"
                      >
                        + Tambah
                      </button>
                    )}
                  </footer>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default KasirMenuGrid
