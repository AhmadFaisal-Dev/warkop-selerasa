import { useState } from 'react'
import { formatRupiah } from '../../utils/formatRupiah.js'

function CupIcon({ className = 'h-11 w-11' }) {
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

function MenuCard({ menu, onEdit, onDelete }) {
  const [failedImageToken, setFailedImageToken] = useState(null)

  const imageUrl =
    typeof menu.image_url === 'string' ? menu.image_url.trim() : ''
  const imageToken = `${imageUrl}::${menu.updated_at || ''}`
  const showImage = imageUrl !== '' && failedImageToken !== imageToken

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-border-default bg-surface-card">
      {/* Foto menu */}
      <div className="relative h-48 w-full overflow-hidden bg-surface-subtle">
        {showImage ? (
          <img
            key={imageToken}
            src={imageUrl}
            alt={menu.name}
            className="h-full w-full object-cover"
            onError={() => setFailedImageToken(imageToken)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-ink-secondary">
            <CupIcon className="h-11 w-11" />
          </div>
        )}

        {menu.is_favorite && (
          <span className="absolute left-3 top-3 rounded-[6px] bg-status-warning-bg px-2 py-1 text-[11px] font-semibold text-status-warning-text">
            ★ Favorit
          </span>
        )}
      </div>

      {/* Informasi menu */}
      <div className="flex flex-1 flex-col p-4">
        <span className="inline-block w-fit rounded-full bg-surface-warm px-3 py-1 text-xs font-medium text-brand-primary">
          {menu.category}
        </span>

        <h3 className="mt-3 text-lg font-semibold text-ink-primary">
          {menu.name}
        </h3>

        <p className="mt-2 min-h-12 text-sm text-ink-muted">
          {menu.description || ''}
        </p>

        <div className="mt-auto pt-4 flex items-center justify-between gap-3">
          <span className="font-bold tabular-nums text-brand-primary">
            {formatRupiah(menu.price)}
          </span>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onEdit(menu)}
              aria-label={`Edit ${menu.name}`}
              className="rounded-lg border border-border-default px-3 py-2 text-sm font-medium text-brand-primary transition-colors hover:bg-surface-subtle"
            >
              Edit
            </button>

            <button
              type="button"
              onClick={() => onDelete(menu)}
              aria-label={`Hapus ${menu.name}`}
              className="rounded-lg bg-status-danger-bg px-3 py-2 text-sm font-medium text-status-danger-text transition-colors hover:opacity-85"
            >
              Hapus
            </button>
          </div>
        </div>

        {!menu.is_available && (
          <p className="mt-3 text-xs font-medium text-status-warning-text">
            Sementara tidak tersedia
          </p>
        )}
      </div>
    </article>
  )
}

export default MenuCard
