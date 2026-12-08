
import { dummyMenus } from '../data/dummyMenus.js'

// Salinan data awal agar data mock dapat diperbarui.
let menus = dummyMenus.map((menu) => ({ ...menu }))

// Mengambil menu aktif untuk katalog pelanggan.
export async function getPublicMenus() {
  return {
    status: 'success',
    message: 'Daftar menu berhasil dimuat.',
    data: menus
      .filter((menu) => menu.is_active === true)
      .map((menu) => ({ ...menu })),
  }
}

/**
 * Mock rekomendasi publik.
 * Fase frontend memakai pencocokan kata sederhana.
 */
export async function getMenuRecommendations(prompt, options = {}) {
  const activeMenus = menus.filter(
    (menu) => menu.is_active === true
  )

  const favorites = activeMenus.filter(
    (menu) => menu.is_favorite === true
  )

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
        `${menu.name} ${menu.category} ${menu.description}`
          .toLocaleLowerCase('id')

      const matchedWords = words.filter((word) =>
        searchableText.includes(word)
      )

      const score =
        matchedWords.length * 2 + (menu.is_favorite ? 1 : 0)

      return { menu, score, matchedWords }
    })
    .sort(
      (a, b) =>
        b.score - a.score || b.menu.price - a.menu.price
    )

  const selectedMenus = rankedMenus.slice(0, 3).map(
    ({ menu, matchedWords }) => ({
      ...menu,
      ai_reason: matchedWords.length
        ? `Pilihan ini sesuai dengan preferensimu, terutama dari ${matchedWords
            .slice(0, 2)
            .join(' dan ')}.`
        : menu.is_favorite
          ? 'Menu favorit pelanggan yang cocok untuk jadi pilihan aman.'
          : `Pilihan ${menu.category.toLocaleLowerCase('id')} dengan rasa khas Warkop Selerasa.`,
    })
  )

  return {
    status: 'success',
    message: 'Rekomendasi menu berhasil diracik.',
    data: {
      recommended_menus: selectedMenus,
    },
  }
}

// Mengambil semua menu untuk halaman pengelolaan kasir,
// termasuk menu yang sudah dinonaktifkan.
export async function getManageableMenus() {
  return {
    status: 'success',
    message: 'Daftar menu pengelolaan berhasil dimuat.',
    data: menus.map((menu) => ({ ...menu })),
  }
}

// Menambahkan menu baru.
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

// Mengedit menu berdasarkan ID.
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

  menus = menus.map((menu) =>
    menu.id === id ? updatedMenu : menu
  )

  return {
    status: 'success',
    message: 'Menu berhasil diperbarui.',
    data: { ...updatedMenu },
  }
}

// Soft delete: menu tidak dihapus dari data,
// tetapi status aktifnya diubah menjadi false.
export async function deleteMenu(id) {
  const existingMenu = menus.find((menu) => menu.id === id)

  if (!existingMenu) {
    throw new Error('Menu tidak ditemukan.')
  }

  menus = menus.map((menu) =>
    menu.id === id
      ? { ...menu, is_active: false }
      : menu
  )

  return {
    status: 'success',
    message: 'Menu berhasil dinonaktifkan.',
    data: { ...existingMenu, is_active: false },
  }
}
