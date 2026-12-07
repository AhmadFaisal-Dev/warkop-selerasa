
import { dummyMenus } from '../data/dummyMenus.js'

export async function getPublicMenus() {
  return {
    status: 'success',
    message: 'Daftar menu berhasil dimuat.',
    data: dummyMenus.filter((menu) => menu.is_active === true),
  }
}

/**
 * Mock rekomendasi publik.
 * Fase frontend memakai pencocokan kata sederhana; kontrak request tetap prompt
 * agar fungsi ini dapat diganti dengan POST /api/v1/recommendations.
 */
export async function getMenuRecommendations(prompt, options = {}) {
  const activeMenus = dummyMenus.filter(
    (menu) => menu.is_active === true
  )

  const favorites = activeMenus.filter(
    (menu) => menu.is_favorite === true
  )

  const normalizedPrompt = String(prompt ?? '').toLocaleLowerCase('id')

  // Jika mode fallback aktif, ambil maksimal 3 menu favorit.
  if (options.fallback) {
    return {
      status: 'success',
      message: 'Menu favorit berhasil dimuat sebagai fallback.',
      data: {
        recommended_menus: favorites.slice(0, 3).map((menu) => ({
          ...menu,
          ai_reason:
            'Menu ini termasuk favorit pelanggan Warkop Selerasa.',
        })),
      },
    }
  }

  // Cocokkan kata-kata dari preferensi dengan data menu.
  const rankedMenus = activeMenus
    .map((menu) => {
      const searchableText =
        `${menu.name} ${menu.category} ${menu.description}`
          .toLocaleLowerCase('id')

      const words = normalizedPrompt
        .split(/[^a-z0-9]+/i)
        .filter((word) => word.length > 2)

      const matchedWords = words.filter((word) =>
        searchableText.includes(word)
      )

      const score =
        matchedWords.length * 2 + (menu.is_favorite ? 1 : 0)

      return {
        menu,
        score,
        matchedWords,
      }
    })
    .sort(
      (a, b) =>
        b.score - a.score || b.menu.price - a.menu.price
    )

  // Ambil maksimal 3 menu dengan nilai kecocokan tertinggi.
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
