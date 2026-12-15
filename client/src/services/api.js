import { dummyMenus } from '../data/dummyMenus.js'
import { clearStaffSession, getStaffToken } from '../utils/auth.js'

const RAW_API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'

export const API_BASE_URL = RAW_API_BASE_URL.replace(/\/+$/, '')

/**
 * Helper jembatan HTTP terpusat berbasis native fetch.
 * - Menambahkan header Content-Type: application/json secara otomatis.
 * - Menyisipkan Authorization: Bearer <token> bila token staf tersedia.
 * - Membersihkan sesi staf otomatis jika menerima 401 Unauthorized (di luar /auth/login).
 * - Mem-parsing respons JSON dan melempar Error berbahasa Indonesia dengan properti error.status.
 */
export async function apiRequest(endpoint, options = {}) {
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
  const url = `${API_BASE_URL}${normalizedEndpoint}`
  const token = getStaffToken()

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  }

  let response
  try {
    response = await fetch(url, {
      ...options,
      headers,
    })
  } catch (networkError) {
    if (networkError?.name === 'AbortError') {
      throw networkError
    }
    throw new Error(
      'Tidak dapat terhubung ke server Warkop Selerasa. Pastikan server backend sudah menyala lalu coba lagi.',
      { cause: networkError }
    )
  }

  let payload = null
  const contentType = response.headers.get('content-type') || ''

  if (contentType.includes('application/json')) {
    try {
      payload = await response.json()
    } catch (parseError) {
      throw new Error(
        'Respons dari server tidak valid (gagal membaca format JSON).',
        { cause: parseError }
      )
    }
  } else {
    const rawText = await response.text()
    if (rawText) {
      try {
        payload = JSON.parse(rawText)
      } catch {
        payload = null
      }
    }
  }

  if (!response.ok || payload?.status === 'fail' || payload?.status === 'error') {
    if (response.status === 401 && normalizedEndpoint !== '/auth/login') {
      clearStaffSession()
    }

    const errorMessage =
      typeof payload?.message === 'string' && payload.message.trim() !== ''
        ? payload.message
        : `Permintaan gagal diproses oleh server (Kode HTTP ${response.status}).`

    const apiError = new Error(errorMessage)
    apiError.status = response.status
    apiError.statusCode = response.status
    throw apiError
  }

  return payload
}

/**
 * Mengambil daftar menu publik aktif dari backend (GET /api/v1/menus).
 */
export async function getPublicMenus() {
  return apiRequest('/menus', { method: 'GET' })
}

/**
 * Melakukan autentikasi staf ke backend (POST /api/v1/auth/login).
 */
export async function loginStaff({ identifier, password }) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password }),
  })
}

/**
 * Mengambil seluruh daftar menu aktif untuk halaman pengelolaan staf (GET /api/v1/menus),
 * termasuk menu yang berstatus tidak tersedia (is_available = false).
 */
export async function getManageableMenus() {
  return apiRequest('/menus', { method: 'GET' })
}

/**
 * Menambahkan menu baru ke PostgreSQL (POST /api/v1/menus — butuh JWT staf).
 */
export async function createMenu(menuData) {
  return apiRequest('/menus', {
    method: 'POST',
    body: JSON.stringify(menuData),
  })
}

/**
 * Memperbarui data atau status ketersediaan menu (PUT /api/v1/menus/:id — butuh JWT staf).
 */
export async function updateMenu(id, menuData) {
  return apiRequest(`/menus/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(menuData),
  })
}

/**
 * Menonaktifkan menu dengan soft delete (DELETE /api/v1/menus/:id — butuh JWT staf).
 */
export async function deleteMenu(id) {
  return apiRequest(`/menus/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
}

// ============================================================================
// Mock sementara untuk halaman Rekomendasi AI (belum masuk tahap integrasi)
// ============================================================================
const mockMenus = dummyMenus.map((menu) => ({ ...menu }))

/**
 * Mock rekomendasi publik.
 * Fase frontend memakai pencocokan kata sederhana.
 */
export async function getMenuRecommendations(prompt, options = {}) {
  const activeMenus = mockMenus.filter((menu) => menu.is_active === true)
  const favorites = activeMenus.filter((menu) => menu.is_favorite === true)
  const normalizedPrompt = String(prompt ?? '').toLocaleLowerCase('id')

  if (options.fallback) {
    return {
      status: 'success',
      message: 'Menu favorit berhasil dimuat sebagai fallback.',
      data: {
        recommended_menus: favorites.slice(0, 3).map((menu) => ({
          ...menu,
          ai_reason: 'Menu ini termasuk favorit pelanggan Warkop Selerasa.',
        })),
      },
    }
  }

  const words = normalizedPrompt
    .split(/[^a-z0-9]+/i)
    .filter((word) => word.length > 2)

  const rankedMenus = activeMenus
    .map((menu) => {
      const searchableText =
        `${menu.name} ${menu.category} ${menu.description}`.toLocaleLowerCase('id')

      const matchedWords = words.filter((word) => searchableText.includes(word))
      const score = matchedWords.length * 2 + (menu.is_favorite ? 1 : 0)

      return { menu, score, matchedWords }
    })
    .sort((a, b) => b.score - a.score || b.menu.price - a.menu.price)

  const selectedMenus = rankedMenus.slice(0, 3).map(({ menu, matchedWords }) => ({
    ...menu,
    ai_reason: matchedWords.length
      ? `Pilihan ini sesuai dengan preferensimu, terutama dari ${matchedWords
          .slice(0, 2)
          .join(' dan ')}.`
      : menu.is_favorite
        ? 'Menu favorit pelanggan yang cocok untuk jadi pilihan aman.'
        : `Pilihan ${menu.category.toLocaleLowerCase('id')} dengan rasa khas Warkop Selerasa.`,
  }))

  return {
    status: 'success',
    message: 'Rekomendasi menu berhasil diracik.',
    data: {
      recommended_menus: selectedMenus,
    },
  }
}
