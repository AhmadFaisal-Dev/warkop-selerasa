import { dummyMenus } from '../data/dummyMenus.js'
import { getStaffSession } from '../utils/auth.js'

const RAW_API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'

export const API_BASE_URL = RAW_API_BASE_URL.replace(/\/+$/, '')

/**
 * Mengambil token JWT staf jika sesi login tersedia di localStorage.
 */
function getStaffToken() {
  const session = getStaffSession()
  if (session && typeof session.token === 'string' && session.token.trim() !== '') {
    return session.token.trim()
  }
  return null
}

/**
 * Helper jembatan HTTP terpusat berbasis native fetch.
 * - Menambahkan header Content-Type: application/json secara otomatis.
 * - Menyisipkan Authorization: Bearer <token> bila token staf tersedia.
 * - Mem-parsing respons JSON dan melempar Error berbahasa Indonesia yang jelas.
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
    const errorMessage =
      typeof payload?.message === 'string' && payload.message.trim() !== ''
        ? payload.message
        : `Permintaan gagal diproses oleh server (Kode HTTP ${response.status}).`

    const apiError = new Error(errorMessage)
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

// ============================================================================
// Mock sementara untuk halaman yang belum masuk tahap integrasi (Tahap 2+)
// ============================================================================
let menus = dummyMenus.map((menu) => ({ ...menu }))

/**
 * Mock rekomendasi publik.
 * Fase frontend memakai pencocokan kata sederhana.
 */
export async function getMenuRecommendations(prompt, options = {}) {
  const activeMenus = menus.filter((menu) => menu.is_active === true)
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

export async function getManageableMenus() {
  return {
    status: 'success',
    message: 'Daftar menu pengelolaan berhasil dimuat.',
    data: menus.map((menu) => ({ ...menu })),
  }
}

export async function createMenu(menuData) {
  const newMenu = {
    ...menuData,
    id: `menu-${Date.now()}`,
    is_active: true,
    is_available: menuData.is_available ?? true,
    is_favorite: menuData.is_favorite ?? false,
  }

  menus = [...menus, newMenu]

  return {
    status: 'success',
    message: 'Menu berhasil ditambahkan.',
    data: { ...newMenu },
  }
}

export async function updateMenu(id, menuData) {
  const existingMenu = menus.find((menu) => menu.id === id)

  if (!existingMenu) {
    throw new Error('Menu tidak ditemukan.')
  }

  const updatedMenu = {
    ...existingMenu,
    ...menuData,
    id: existingMenu.id,
  }

  menus = menus.map((menu) => (menu.id === id ? updatedMenu : menu))

  return {
    status: 'success',
    message: 'Menu berhasil diperbarui.',
    data: { ...updatedMenu },
  }
}

export async function deleteMenu(id) {
  const existingMenu = menus.find((menu) => menu.id === id)

  if (!existingMenu) {
    throw new Error('Menu tidak ditemukan.')
  }

  menus = menus.map((menu) =>
    menu.id === id ? { ...menu, is_active: false } : menu
  )

  return {
    status: 'success',
    message: 'Menu berhasil dinonaktifkan.',
    data: { ...existingMenu, is_active: false },
  }
}
