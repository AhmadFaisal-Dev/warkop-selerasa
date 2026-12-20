/**
 * Replace the existing mock getMenuRecommendations() implementation in
 * client/src/services/api.js with this function. Keep using apiRequest so the
 * browser calls Express, never FastAPI or Gemini directly.
 */
export async function getMenuRecommendations(prompt, options = {}) {
  const filters = options.filters || options;
  return apiRequest('/recommendations', {
    method: 'POST',
    body: JSON.stringify({
      prompt: String(prompt ?? '').trim(),
      filters: {
        ...(filters.kategori ? { kategori: filters.kategori } : {}),
        ...(filters.suhu ? { suhu: filters.suhu } : {}),
        ...(filters.kemanisan ? { kemanisan: filters.kemanisan } : {}),
        ...(filters.max_harga !== undefined && filters.max_harga !== null
          ? { max_harga: Number(filters.max_harga) }
          : {}),
        ...(filters.top_k ? { top_k: Number(filters.top_k) } : {}),
      },
    }),
  });
}
