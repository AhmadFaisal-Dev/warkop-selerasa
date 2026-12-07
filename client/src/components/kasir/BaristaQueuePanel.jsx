import {
  formatQueueNumber,
  formatRupiah,
  formatTimeWib,
} from '../../utils/formatRupiah.js'

function BaristaQueuePanel({
  waitingOrders,
  completedOrders,
  onCompleteOrder,
  onGoToPos,
}) {
  return (
    <div className="flex flex-col gap-8">
      {/* Section 1: Menunggu Barista */}
      <section aria-labelledby="antrean-aktif-heading" className="flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2
              id="antrean-aktif-heading"
              className="text-lg font-bold text-ink-primary"
            >
              Menunggu Barista
            </h2>
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold tabular-nums ${
                waitingOrders.length > 0
                  ? 'bg-status-warning-bg text-status-warning-text'
                  : 'bg-surface-subtle text-ink-secondary'
              }`}
            >
              {waitingOrders.length} pesanan aktif
            </span>
          </div>

          <button
            type="button"
            onClick={onGoToPos}
            className="h-9 px-4 rounded-[10px] bg-surface-card border border-border-default text-ink-secondary hover:bg-surface-subtle text-xs font-semibold transition-colors"
          >
            + Buat Pesanan Baru
          </button>
        </header>

        {waitingOrders.length === 0 ? (
          <div className="bg-surface-card border border-border-default rounded-2xl p-8 text-center flex flex-col items-center gap-2">
            <p className="text-sm font-semibold text-ink-primary">
              Belum ada pesanan yang menunggu barista saat ini.
            </p>
            <p className="text-xs text-ink-secondary">
              Pesanan baru yang dicatat di Kasir POS akan langsung muncul di sini.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {waitingOrders.map((order) => (
              <article
                key={order.id}
                className="bg-surface-card border border-border-default rounded-2xl p-5 flex flex-col justify-between gap-4 h-full"
              >
                <div className="flex flex-col gap-4">
                  {/* Header Kartu Pesanan */}
                  <header className="flex items-start justify-between gap-2 pb-3 border-b border-border-default">
                    <div className="flex flex-col gap-0.5">
                      <h3 className="text-base font-bold text-ink-primary tabular-nums">
                        {formatQueueNumber(order.queue_number)} • {order.customer_label}
                      </h3>
                      <span className="text-xs text-ink-secondary tabular-nums">
                        {formatTimeWib(order.created_at)}
                      </span>
                    </div>

                    <span className="px-2.5 py-1 rounded-full bg-status-warning-bg text-status-warning-text text-[11px] font-semibold shrink-0">
                      {order.status}
                    </span>
                  </header>

                  {/* Daftar Item Pesanan */}
                  <ul aria-label={`Rincian pesanan ${order.customer_label}`} className="flex flex-col gap-2">
                    {order.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-2 text-sm"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="px-2 py-0.5 rounded-[6px] bg-surface-subtle text-brand-primary text-xs font-semibold tabular-nums shrink-0">
                            {item.quantity}x
                          </span>
                          <span className="text-ink-primary font-medium truncate">
                            {item.name}
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-ink-secondary tabular-nums shrink-0">
                          {formatRupiah(item.subtotal)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* Catatan Barista */}
                  {order.notes && (
                    <div className="bg-surface-subtle rounded-[10px] px-3 py-2.5 text-xs text-ink-secondary">
                      <span className="font-semibold text-ink-primary">Catatan: </span>
                      {order.notes}
                    </div>
                  )}
                </div>

                {/* Footer Kartu & Aksi Selesai */}
                <footer className="flex flex-col gap-3 pt-3 border-t border-border-default">
                  <div className="flex items-center justify-between text-sm">
                    <span className="px-2 py-0.5 rounded-[6px] bg-surface-subtle text-ink-secondary text-xs font-semibold">
                      {order.payment_method}
                    </span>
                    <span className="text-base font-bold text-brand-primary tabular-nums">
                      {formatRupiah(order.total_amount)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onCompleteOrder(order.id)}
                    className="w-full h-10 px-4 rounded-[10px] bg-brand-primary hover:bg-brand-hover text-ink-on-dark text-sm font-semibold transition-colors"
                  >
                    ✓ Tandai Selesai
                  </button>
                </footer>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Riwayat Selesai Hari Ini */}
      <section aria-labelledby="riwayat-selesai-heading" className="flex flex-col gap-3">
        <header className="flex items-center gap-3">
          <h2
            id="riwayat-selesai-heading"
            className="text-lg font-bold text-ink-primary"
          >
            Riwayat Selesai Hari Ini
          </h2>
          <span className="px-2.5 py-1 rounded-full bg-surface-subtle text-ink-secondary text-[11px] font-semibold tabular-nums">
            {completedOrders.length} selesai
          </span>
        </header>

        {completedOrders.length === 0 ? (
          <div className="bg-surface-card border border-border-default rounded-xl px-4 py-5 text-center text-[13px] text-ink-muted">
            Belum ada pesanan yang selesai hari ini.
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {completedOrders.map((order) => {
              const itemSummary = order.items
                .map((item) => `${item.quantity}x ${item.name}`)
                .join(', ')

              return (
                <article
                  key={order.id}
                  className="bg-surface-card border border-border-default rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-sm font-bold text-ink-primary tabular-nums shrink-0">
                      {formatQueueNumber(order.queue_number)}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <h3 className="text-sm font-semibold text-ink-primary">
                        {order.customer_label}
                      </h3>
                      <p className="text-xs text-ink-secondary truncate max-w-md">
                        {itemSummary}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-ink-secondary tabular-nums">
                      {formatTimeWib(order.created_at)}
                    </span>
                    <span className="px-2 py-0.5 rounded-[6px] bg-surface-subtle text-ink-secondary text-xs font-semibold">
                      {order.payment_method}
                    </span>
                    <span className="text-sm font-bold text-brand-primary tabular-nums">
                      {formatRupiah(order.total_amount)}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-status-success-bg text-status-success-text text-[11px] font-semibold">
                      ✓ Selesai
                    </span>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

export default BaristaQueuePanel
