import { formatQueueNumber, formatRupiah } from '../../utils/formatRupiah.js'

const PAYMENT_METHODS = ['Cash', 'QRIS']

function KasirCartPanel({
  cartItems,
  totalAmount,
  totalQuantity,
  nextQueueNumber,
  customerLabel,
  onCustomerLabelChange,
  paymentMethod,
  onPaymentMethodChange,
  notes,
  onNotesChange,
  formError,
  onIncrementItem,
  onDecrementItem,
  onRemoveItem,
  onClearCart,
  onSubmitOrder,
}) {
  const isCartEmpty = cartItems.length === 0

  return (
    <aside
      aria-labelledby="keranjang-heading"
      className="bg-surface-card border border-border-default rounded-2xl p-5 flex flex-col gap-4 sticky top-6 max-h-[calc(100vh-3rem)]"
    >
      {/* Header Keranjang */}
      <header className="shrink-0 flex items-center justify-between gap-2 pb-3 border-b border-border-default">
        <div className="flex flex-col gap-0.5">
          <h2 id="keranjang-heading" className="text-lg font-bold text-ink-primary">
            Keranjang Pesanan
          </h2>
          <span className="text-xs text-ink-secondary tabular-nums">
            Antrean berikutnya: {formatQueueNumber(nextQueueNumber)}
          </span>
        </div>

        {!isCartEmpty && (
          <button
            type="button"
            onClick={onClearCart}
            className="text-xs font-semibold text-ink-muted hover:text-status-danger-text transition-colors"
          >
            Reset
          </button>
        )}
      </header>

      {/* Daftar Item Keranjang */}
      {isCartEmpty ? (
        <div className="bg-surface-base border border-border-default rounded-xl p-5 text-center flex flex-col gap-1 shrink-0">
          <p className="text-sm font-semibold text-ink-secondary">
            Keranjang masih kosong
          </p>
          <p className="text-xs text-ink-muted">
            Pilih menu dari katalog di sebelah kiri untuk mulai mencatat pesanan.
          </p>
        </div>
      ) : (
        <ul aria-label="Daftar item pesanan" className="flex-1 overflow-y-auto min-h-0 flex flex-col gap-3 pr-1">
          {cartItems.map((item) => (
            <li
              key={item.menu_id}
              className="bg-surface-base border border-border-default rounded-xl p-3 flex flex-col gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-ink-primary leading-snug">
                    {item.name}
                  </span>
                  <span className="text-xs text-ink-secondary tabular-nums">
                    {formatRupiah(item.unit_price)} / porsi
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveItem(item.menu_id)}
                  aria-label={`Hapus ${item.name} dari keranjang`}
                  className="w-7 h-7 rounded-lg bg-status-danger-bg text-status-danger-text flex items-center justify-center shrink-0 transition-opacity hover:opacity-80"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onDecrementItem(item.menu_id)}
                    aria-label={`Kurangi jumlah ${item.name}`}
                    className="w-7 h-7 rounded-lg bg-surface-card border border-border-default text-ink-primary hover:bg-surface-subtle text-sm font-bold flex items-center justify-center transition-colors"
                  >
                    -
                  </button>
                  <span className="min-w-[24px] text-center text-sm font-bold text-ink-primary tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onIncrementItem(item.menu_id)}
                    aria-label={`Tambah jumlah ${item.name}`}
                    className="w-7 h-7 rounded-lg bg-surface-card border border-border-default text-ink-primary hover:bg-surface-subtle text-sm font-bold flex items-center justify-center transition-colors"
                  >
                    +
                  </button>
                </div>

                <span className="text-sm font-bold text-brand-primary tabular-nums">
                  {formatRupiah(item.subtotal)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Form Detail & Submit Pesanan */}
      <form
        onSubmit={onSubmitOrder}
        noValidate
        className="shrink-0 flex flex-col gap-3.5 border-t border-border-default pt-4"
      >
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="kasir-customer-label"
            className="text-xs font-semibold text-ink-primary"
          >
            Nama Pelanggan / Meja
          </label>
          <input
            id="kasir-customer-label"
            type="text"
            value={customerLabel}
            onChange={(event) => onCustomerLabelChange(event.target.value)}
            placeholder="Contoh: Meja 5 atau Budi"
            aria-invalid={Boolean(formError)}
            aria-describedby={formError ? 'kasir-form-error' : undefined}
            className={`h-10 rounded-[10px] bg-surface-base border px-3.5 text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none ${
              formError
                ? 'border-status-danger-text focus:border-status-danger-text'
                : 'border-border-default focus:border-brand-primary'
            }`}
          />
          {formError && (
            <p id="kasir-form-error" className="text-xs text-status-danger-text mt-0.5">
              {formError}
            </p>
          )}
        </div>

        <fieldset className="flex flex-col gap-1.5">
          <legend className="text-xs font-semibold text-ink-primary mb-1">
            Metode Pembayaran
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {PAYMENT_METHODS.map((method) => {
              const isSelected = paymentMethod === method
              return (
                <button
                  key={method}
                  type="button"
                  onClick={() => onPaymentMethodChange(method)}
                  aria-pressed={isSelected}
                  className={`h-10 rounded-[10px] text-sm font-semibold transition-colors ${
                    isSelected
                      ? 'bg-brand-primary text-ink-on-dark'
                      : 'bg-surface-base border border-border-default text-ink-secondary hover:bg-surface-subtle'
                  }`}
                >
                  {method}
                </button>
              )
            })}
          </div>
        </fieldset>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="kasir-order-notes"
            className="text-xs font-semibold text-ink-primary"
          >
            Catatan Barista (Opsional)
          </label>
          <textarea
            id="kasir-order-notes"
            rows={2}
            value={notes}
            onChange={(event) => onNotesChange(event.target.value)}
            placeholder="Mis. Es sedikit, gula terpisah..."
            className="min-h-[64px] rounded-[10px] bg-surface-base border border-border-default p-3 text-[13px] text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-brand-primary resize-none"
          />
        </div>

        {/* Ringkasan Total */}
        <div className="bg-surface-subtle rounded-xl p-3.5 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs text-ink-secondary">
            <span>Total Item</span>
            <span className="font-semibold tabular-nums">{totalQuantity} item</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-ink-primary">Total Bayar</span>
            <span className="text-lg font-bold text-brand-primary tabular-nums">
              {formatRupiah(totalAmount)}
            </span>
          </div>
        </div>

        <button
          type="submit"
          disabled={isCartEmpty}
          className={`h-11 px-5 rounded-[10px] bg-brand-primary text-ink-on-dark text-sm font-semibold transition-colors ${
            isCartEmpty
              ? 'opacity-50 cursor-not-allowed'
              : 'hover:bg-brand-hover'
          }`}
        >
          Simpan Pesanan →
        </button>
      </form>
    </aside>
  )
}

export default KasirCartPanel
