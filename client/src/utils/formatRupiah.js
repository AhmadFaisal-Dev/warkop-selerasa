/**
 * Format angka integer menjadi format Rupiah baku Warkop Selerasa: "Rp18.000"
 * (tanpa spasi setelah "Rp" dan tanpa ",00").
 */
export function formatRupiah(amount) {
  const numeric = Number(amount) || 0
  const formatted = new Intl.NumberFormat('id-ID').format(numeric)
  return `Rp${formatted}`
}

/**
 * Format nomor antrean harian menjadi 4 digit dengan awalan "#", mis. "#0001".
 */
export function formatQueueNumber(queueNumber) {
  return `#${String(queueNumber).padStart(4, '0')}`
}

/**
 * Format ISO timestamp menjadi jam lokal ringkas, mis. "14:35 WIB".
 */
export function formatTimeWib(isoString) {
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return '--:-- WIB'
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes} WIB`
}
