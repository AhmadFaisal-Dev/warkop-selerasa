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
 * Mengambil token JWT staf dari sesi aktif di localStorage.
 */
export function getStaffToken() {
  const session = getStaffSession()
  if (session && typeof session.token === 'string' && session.token.trim() !== '') {
    return session.token.trim()
  }
  return null
}

/**
 * Mengambil objek profil user staf dari sesi aktif di localStorage.
 */
export function getStaffUser() {
  const session = getStaffSession()
  if (session && session.user && typeof session.user === 'object') {
    return session.user
  }
  return null
}

/**
 * Menyimpan objek sesi staf asli dari backend ({ token, user }) ke localStorage.
 */
export function setStaffSession({ token, user } = {}) {
  if (
    typeof token !== 'string' ||
    token.trim() === '' ||
    !user ||
    typeof user !== 'object'
  ) {
    return
  }

  const sessionPayload = {
    token: token.trim(),
    user: {
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      role: user.role,
    },
    loggedInAt: new Date().toISOString(),
  }

  try {
    window.localStorage.setItem(STAFF_SESSION_KEY, JSON.stringify(sessionPayload))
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
 * Memeriksa apakah staf sedang memiliki sesi JWT aktif yang valid.
 */
export function isAuthenticated() {
  const token = getStaffToken()
  const user = getStaffUser()
  return Boolean(token && user && (user.id || user.username))
}
