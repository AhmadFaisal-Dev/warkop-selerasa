
import { useEffect, useState } from 'react'

const initialForm = {
  name: '',
  category: 'Kopi',
  price: '',
  description: '',
  image_url: '',
  is_available: true,
}

const categories = ['Kopi', 'Non-Kopi', 'Snack', 'Makanan']

function MenuFormModal({ isOpen, menu, onClose, onSubmit }) {
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')

  const isEdit = Boolean(menu)

  useEffect(() => {
    if (!isOpen) return

    setForm(
      menu
        ? {
            name: menu.name,
            category: menu.category,
            price: String(menu.price),
            description: menu.description,
            image_url: menu.image_url || '',
            is_available: menu.is_available ?? true,
          }
        : initialForm
    )

    setError('')
  }, [isOpen, menu])

  if (!isOpen) return null

  function handleChange(event) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (!form.name.trim() || !form.price || !form.description.trim()) {
      setError('Nama, harga, dan deskripsi wajib diisi.')
      return
    }

    const price = Number(form.price)

    if (!Number.isInteger(price) || price <= 0) {
      setError('Harga harus berupa angka bulat lebih dari 0.')
      return
    }

    try {
      await onSubmit({
        ...form,
        name: form.name.trim(),
        price,
        description: form.description.trim(),
      })
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan. Silakan coba lagi.')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="menu-form-title"
        className="max-h-[90vh] w-full max-w-[500px] overflow-y-auto rounded-[20px] bg-white p-6"
      >
        <div className="mb-6 flex items-center justify-between">
          <h2
            id="menu-form-title"
            className="text-xl font-semibold text-[#1F1610]"
          >
            {isEdit ? 'Edit Menu' : 'Tambah Menu Baru'}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="text-2xl text-[#7A6C62]"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="menu-name"
              className="mb-2 block text-sm font-medium text-[#1F1610]"
            >
              Nama Menu
            </label>
            <input
              id="menu-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Contoh: Es Kopi Susu"
              className="w-full rounded-xl border border-[#E5DDD3] px-4 py-3 outline-none focus:border-[#4A3222]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#1F1610]">
              Kategori
            </label>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      category,
                    }))
                  }
                  className={`rounded-full border px-4 py-2 text-sm ${
                    form.category === category
                      ? 'border-[#4A3222] bg-[#4A3222] text-white'
                      : 'border-[#E5DDD3] text-[#5E5046]'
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
              className="mb-2 block text-sm font-medium text-[#1F1610]"
            >
              Harga Jual (Rp)
            </label>
            <input
              id="menu-price"
              name="price"
              type="number"
              min="1"
              step="1"
              value={form.price}
              onChange={handleChange}
              placeholder="18000"
              className="w-full rounded-xl border border-[#E5DDD3] px-4 py-3 outline-none focus:border-[#4A3222]"
            />
          </div>

          <div>
            <label
              htmlFor="menu-description"
              className="mb-2 block text-sm font-medium text-[#1F1610]"
            >
              Deskripsi Singkat
            </label>
            <textarea
              id="menu-description"
              name="description"
              rows="3"
              value={form.description}
              onChange={handleChange}
              placeholder="Ceritakan menu ini..."
              className="w-full resize-y rounded-xl border border-[#E5DDD3] px-4 py-3 outline-none focus:border-[#4A3222]"
            />
          </div>

          <div>
            <label
              htmlFor="menu-image"
              className="mb-2 block text-sm font-medium text-[#1F1610]"
            >
              URL Foto Menu
            </label>
            <input
              id="menu-image"
              name="image_url"
              type="url"
              value={form.image_url}
              onChange={handleChange}
              placeholder="https://contoh.com/foto-menu.jpg"
              className="w-full rounded-xl border border-[#E5DDD3] px-4 py-3 outline-none focus:border-[#4A3222]"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-[#5E5046]">
            <input
              type="checkbox"
              checked={form.is_available}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  is_available: event.target.checked,
                }))
              }
            />
            Menu tersedia untuk dipesan
          </label>

          {error && (
            <p role="alert" className="text-sm text-[#B42318]">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-[#E5DDD3] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E5DDD3] px-5 py-3 text-sm font-medium text-[#5E5046]"
            >
              Batal
            </button>

            <button
              type="submit"
              className="rounded-xl bg-[#4A3222] px-5 py-3 text-sm font-medium text-white hover:bg-[#362317]"
            >
              {isEdit ? 'Simpan Perubahan' : 'Simpan Menu'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default MenuFormModal
