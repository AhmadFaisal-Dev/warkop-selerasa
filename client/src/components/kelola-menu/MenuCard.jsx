
import { formatRupiah } from '../../utils/formatRupiah.js'

function MenuCard({ menu, onEdit, onDelete }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-[#E5DDD3] bg-white">
      {/* Foto menu */}
      <div className="h-48 w-full overflow-hidden bg-[#F2EBE3]">
        {menu.image_url ? (
          <img
            src={menu.image_url}
            alt={menu.name}
            className="h-full w-full object-cover"
            onError={(event) => {
              event.currentTarget.style.display = 'none'
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl text-[#7A6C62]">
            ☕
          </div>
        )}
      </div>

      {/* Informasi menu */}
      <div className="p-4">
        <span className="inline-block rounded-full bg-[#F0DECC] px-3 py-1 text-xs font-medium text-[#4A3222]">
          {menu.category}
        </span>

        <h3 className="mt-3 text-lg font-semibold text-[#1F1610]">
          {menu.name}
        </h3>

        <p className="mt-2 min-h-12 text-sm text-[#7A6C62]">
          {menu.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="font-bold tabular-nums text-[#4A3222]">
            {formatRupiah(menu.price)}
          </span>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onEdit(menu)}
              aria-label={`Edit ${menu.name}`}
              className="rounded-lg border border-[#E5DDD3] px-3 py-2 text-sm text-[#4A3222] hover:bg-[#F2EBE3]"
            >
              Edit
            </button>

            <button
              type="button"
              onClick={() => onDelete(menu)}
              aria-label={`Hapus ${menu.name}`}
              className="rounded-lg bg-[#FCE8E6] px-3 py-2 text-sm text-[#B42318] hover:bg-[#F9D5D1]"
            >
              Hapus
            </button>
          </div>
        </div>

        {!menu.is_available && (
          <p className="mt-3 text-xs font-medium text-[#A66A16]">
            Sementara tidak tersedia
          </p>
        )}
      </div>
    </article>
  )
}

export default MenuCard
