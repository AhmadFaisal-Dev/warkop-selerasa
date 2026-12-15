import { useEffect, useState } from 'react'

const CATEGORIES = ['Kopi', 'Non-Kopi', 'Snack', 'Makanan']

function buildInitialForm(menu) {
  if (!menu) {
    return {
      name: '',
      category: 'Kopi',
      price: '',
      description: '',
      image_url: '',
      is_available: true,
      is_favorite: false,
    }
  }

  return {
    name: menu.name ?? '',
    category: CATEGORIES.includes(menu.category) ? menu.category : 'Kopi',
    price:
      menu.price !== undefined && menu.price !== null ? String(menu.price) : '',
    description: menu.description ?? '',
    image_url: menu.image_url ?? '',
    is_available: menu.is_available ?? true,
    is_favorite: Boolean(menu.is_favorite),
  }
}

function MenuFormModal({
  isOpen,
  menu,
  isSubmitting = false,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(() => buildInitialForm(menu))
  const [error, setError] = useState('')

  const isEdit = Boolean(menu)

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

  if (!isOpen) return null

  function handleChange(event) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
    if (error) setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (isSubmitting) return

    const trimmedName = form.name.trim()
    const rawPrice = String(form.price).trim()

    if (!trimmedName) {
      setError('Nama menu wajib diisi.')
      return
    }

    if (trimmedName.length < 2) {
      setError('Nama menu minimal 2 karakter.')
      return
    }

    if (rawPrice === '') {
      setError('Harga menu wajib diisi.')
      return
    }

    const price = Number(rawPrice)

    if (!Number.isInteger(price) || price < 0) {
      setError('Harga menu harus berupa angka bulat dan tidak boleh negatif.')
      return
    }

    setError('')

    try {
      await onSubmit({
        name: trimmedName,
        category: form.category,
        price,
        description: form.description.trim(),
        image_url: form.image_url.trim(),
        is_available: Boolean(form.is_available),
        is_favorite: Boolean(form.is_favorite),
      })
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Terjadi kesalahan saat menyimpan menu. Silakan coba lagi.'
      )
    }
  }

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
        role="dialog"
        aria-modal="true"
        aria-labelledby="menu-form-title"
        className="max-h-[90vh] w-full max-w-[500px] overflow-y-auto rounded-[20px] border border-border-default bg-surface-card p-6"
      >
        <div className="mb-6 flex items-center justify-between">
          <h2
            id="menu-form-title"
            className="text-xl font-semibold text-ink-primary"
          >
            {isEdit ? 'Edit Menu' : 'Tambah Menu Baru'}
          </h2>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Tutup modal"
            className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-border-default bg-surface-base text-xl text-ink-secondary transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-50"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="menu-name"
              className="mb-2 block text-sm font-medium text-ink-primary"
            >
              Nama Menu
            </label>
            <input
              id="menu-name"
              name="name"
              type="text"
              disabled={isSubmitting}
              value={form.name}
              onChange={handleChange}
              placeholder="Contoh: Es Kopi Susu"
              className="w-full rounded-xl border border-border-default bg-surface-base px-4 py-3 text-sm text-ink-primary placeholder:text-ink-muted outline-none focus:border-brand-primary disabled:opacity-75"
            />
          </div>

          <div>
            <span className="mb-2 block text-sm font-medium text-ink-primary">
              Kategori
            </span>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  disabled={isSubmitting}
                  aria-pressed={form.category === category}
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      category,
                    }))
                  }
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                    form.category === category
                      ? 'border-brand-primary bg-brand-primary text-ink-on-dark'
                      : 'border-border-default bg-surface-card text-ink-secondary hover:bg-surface-base'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="menu-price"
              className="mb-2 block text-sm font-medium text-ink-primary"
            >
              Harga Jual (Rp)
            </label>
            <input
              id="menu-price"
              name="price"
              type="number"
              min="0"
              step="1"
              disabled={isSubmitting}
              value={form.price}
              onChange={handleChange}
              placeholder="18000"
              className="w-full rounded-xl border border-border-default bg-surface-base px-4 py-3 text-sm tabular-nums text-ink-primary placeholder:text-ink-muted outline-none focus:border-brand-primary disabled:opacity-75"
            />
          </div>

          <div>
            <label
              htmlFor="menu-description"
              className="mb-2 block text-sm font-medium text-ink-primary"
            >
              Deskripsi Singkat
            </label>
            <textarea
              id="menu-description"
              name="description"
              rows="3"
              disabled={isSubmitting}
              value={form.description}
              onChange={handleChange}
              placeholder="Ceritakan menu ini..."
              className="w-full resize-y rounded-xl border border-border-default bg-surface-base px-4 py-3 text-sm text-ink-primary placeholder:text-ink-muted outline-none focus:border-brand-primary disabled:opacity-75"
            />
          </div>

          <div>
            <label
              htmlFor="menu-image"
              className="mb-2 block text-sm font-medium text-ink-primary"
            >
              URL Foto Menu
            </label>
            <input
              id="menu-image"
              name="image_url"
              type="text"
              disabled={isSubmitting}
              value={form.image_url}
              onChange={handleChange}
              placeholder="Contoh: /images/kopi-susu.jpg atau https://..."
              className="w-full rounded-xl border border-border-default bg-surface-base px-4 py-3 text-sm text-ink-primary placeholder:text-ink-muted outline-none focus:border-brand-primary disabled:opacity-75"
            />
          </div>

          <div className="space-y-2.5 pt-1">
            <label className="flex items-center gap-2.5 text-sm text-ink-secondary">
              <input
                type="checkbox"
                disabled={isSubmitting}
                checked={form.is_available}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    is_available: event.target.checked,
                  }))
                }
                className="h-4 w-4 accent-brand-primary"
              />
              <span>Menu tersedia untuk dipesan</span>
            </label>

            <label className="flex items-center gap-2.5 text-sm text-ink-secondary">
              <input
                type="checkbox"
                disabled={isSubmitting}
                checked={form.is_favorite}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    is_favorite: event.target.checked,
                  }))
                }
                className="h-4 w-4 accent-brand-primary"
              />
              <span>Tandai sebagai Menu Favorit</span>
            </label>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-status-danger-text/30 bg-status-danger-bg px-3.5 py-2.5 text-xs font-medium text-status-danger-text"
            >
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-border-default pt-4">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="rounded-xl border border-border-default bg-surface-card px-5 py-3 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-base disabled:cursor-not-allowed disabled:opacity-50"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-brand-primary px-5 py-3 text-sm font-semibold text-ink-on-dark transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting
                ? 'Menyimpan...'
                : isEdit
                  ? 'Simpan Perubahan'
                  : 'Simpan Menu'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default MenuFormModal
