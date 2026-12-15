import { useEffect } from 'react'

function DeleteMenuModal({
  isOpen,
  menu,
  isSubmitting = false,
  onClose,
  onConfirm,
}) {
  useEffect(() => {
    if (!isOpen) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, isSubmitting, onClose])

  if (!isOpen || !menu) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose()
        }
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-menu-title"
        className="w-full max-w-[420px] rounded-[20px] border border-border-default bg-surface-card p-6"
      >
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-status-danger-bg text-status-danger-text">
          <svg
            aria-hidden="true"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.75"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m2 0v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6h12ZM10 11v6m4-6v6"
            />
          </svg>
        </div>

        <h2
          id="delete-menu-title"
          className="text-xl font-semibold text-ink-primary"
        >
          Hapus Menu?
        </h2>

        <p className="mt-3 text-sm leading-6 text-ink-secondary">
          Kamu yakin ingin menghapus menu{' '}
          <strong className="text-ink-primary">{menu.name}</strong>? Menu akan
          dinonaktifkan dan tidak ditampilkan kepada pelanggan. Riwayat
          transaksi yang sudah ada tetap tersimpan.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="rounded-xl border border-border-default bg-surface-card px-5 py-3 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-base disabled:cursor-not-allowed disabled:opacity-50"
          >
            Batal
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => onConfirm(menu)}
            className="rounded-xl bg-status-danger-text px-5 py-3 text-sm font-semibold text-ink-on-dark transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? 'Menghapus...' : 'Ya, Hapus Menu'}
          </button>
        </div>
      </section>
    </div>
  )
}

export default DeleteMenuModal
