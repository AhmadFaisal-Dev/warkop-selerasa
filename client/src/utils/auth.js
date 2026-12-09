const STAFF_SESSION_KEY = 'warkop_staff_session'

/**
 * Mengambil objek sesi staf dari localStorage secara aman.
 */
export function getStaffSession() {
  try {
    const raw = window.localStorage.getItem(STAFF_SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    return parsed
  } catch {
    return null
  }
}

/**
 * Menyimpan objek sesi staf ke localStorage.
 */
export function setStaffSession(session) {
  try {
    window.localStorage.setItem(STAFF_SESSION_KEY, JSON.stringify(session))
  } catch {
    // Abaikan jika penyimpanan browser dibatasi (mis. mode privat ketat)
  }
}

/**
 * Menghapus sesi staf dari localStorage saat logout.
 */
export function clearStaffSession() {
  try {
    window.localStorage.removeItem(STAFF_SESSION_KEY)
  } catch {
    // Abaikan jika penyimpanan browser tidak tersedia
  }
}

/**
 * Memeriksa apakah staf sedang memiliki sesi aktif.
 */
export function isAuthenticated() {
  const session = getStaffSession()
  return Boolean(session && session.username)
}
