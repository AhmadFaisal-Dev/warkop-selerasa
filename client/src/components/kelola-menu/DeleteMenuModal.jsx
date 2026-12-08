
function DeleteMenuModal({ isOpen, menu, onClose, onConfirm }) {
  if (!isOpen || !menu) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-menu-title"
        className="w-full max-w-[420px] rounded-[20px] bg-white p-6"
      >
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#FCE8E6] text-xl text-[#B42318]">
          !
        </div>

        <h2
          id="delete-menu-title"
          className="text-xl font-semibold text-[#1F1610]"
        >
          Hapus Menu?
        </h2>

        <p className="mt-3 text-sm leading-6 text-[#5E5046]">
          Kamu yakin ingin menghapus menu{' '}
          <strong>{menu.name}</strong>? Menu akan dinonaktifkan dan tidak
          ditampilkan kepada pelanggan. Riwayat transaksi yang sudah ada
          tetap tersimpan.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E5DDD3] px-5 py-3 text-sm font-medium text-[#5E5046]"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={() => onConfirm(menu)}
            className="rounded-xl bg-[#B42318] px-5 py-3 text-sm font-medium text-white hover:bg-[#8F1D14]"
          >
            Ya, Hapus Menu
          </button>
        </div>
      </section>
    </div>
  )
}

export default DeleteMenuModal
