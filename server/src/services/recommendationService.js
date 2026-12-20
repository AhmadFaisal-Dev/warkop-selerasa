import pool from '../config/db.js';

const AI_SERVICE_URL = (process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');
const AI_SERVICE_TIMEOUT_MS = Number(process.env.AI_SERVICE_TIMEOUT_MS || 10000);

const makeError = (message, statusCode = 500) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const getRecommendations = async ({ prompt, filters = {} }) => {
  const result = await pool.query(
    `SELECT id, name, category, price, description, image_url,
            is_active, is_available, is_favorite
     FROM menus
     WHERE is_active = TRUE AND is_available = TRUE
     ORDER BY is_favorite DESC, created_at ASC`
  );
  const liveMenus = result.rows;

  if (liveMenus.length === 0) {
    return {
      recommended_menus: [],
      assistant_message: 'Belum ada menu aktif dan tersedia untuk direkomendasikan.',
      model_used: 'none',
      is_fallback: false,
      warnings: [],
    };
  }

  const catalog = liveMenus.map((menu) => ({
    menu_id: String(menu.id),
    nama_menu: menu.name,
    kategori: menu.category,
    harga_idr: Number(menu.price),
    deskripsi: menu.description || '',
    image_url: menu.image_url || '',
    is_active: Boolean(menu.is_active),
    is_available: Boolean(menu.is_available),
    is_favorite: Boolean(menu.is_favorite),
    // Database saat ini belum menyimpan suhu/kemanisan/profil_rasa.
    // Jangan menambahkan nilai asumsi pada katalog live.
  }));

  const payload = {
    query_text: prompt || null,
    kategori: filters.kategori,
    suhu: filters.suhu,
    kemanisan: filters.kemanisan,
    max_harga: filters.max_harga,
    top_k: filters.top_k || 3,
    catalog,
  };
  for (const key of Object.keys(payload)) {
    if (payload[key] === undefined) delete payload[key];
  }

  const headers = { 'Content-Type': 'application/json' };
  if (process.env.AI_SERVICE_TOKEN) {
    headers['X-AI-Service-Token'] = process.env.AI_SERVICE_TOKEN;
  }

  let aiResponse;
  try {
    aiResponse = await fetch(`${AI_SERVICE_URL}/api/v1/recommend`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(AI_SERVICE_TIMEOUT_MS),
    });
  } catch (error) {
    const isTimeout = error?.name === 'TimeoutError' || error?.name === 'AbortError';
    throw makeError(
      isTimeout
        ? 'Layanan rekomendasi sedang lambat. Silakan coba lagi atau lihat katalog menu.'
        : 'Layanan rekomendasi belum dapat dihubungi. Katalog menu tetap tersedia.',
      503
    );
  }

  if (!aiResponse.ok) {
    // Do not expose the internal FastAPI response or provider details publicly.
    throw makeError(
      aiResponse.status === 422
        ? 'Preferensi rekomendasi tidak valid.'
        : 'Layanan rekomendasi sedang tidak tersedia. Silakan lihat katalog menu.',
      aiResponse.status === 422 ? 400 : 503
    );
  }

  let aiData;
  try {
    aiData = await aiResponse.json();
  } catch {
    throw makeError('Respons layanan rekomendasi tidak valid.', 502);
  }

  // Rebuild every public menu field from PostgreSQL. AI may only suggest IDs
  // and explanations; it is never the source of name, price, or image URL.
  const menuById = new Map(liveMenus.map((menu) => [String(menu.id), menu]));
  const recommendedMenus = (Array.isArray(aiData.recommendations) ? aiData.recommendations : [])
    .map((item) => {
      const menu = menuById.get(String(item.menu_id));
      if (!menu || !menu.is_active || !menu.is_available) return null;
      if (String(menu.name) !== String(item.nama_menu)) return null;
      if (Number(menu.price) !== Number(item.harga_idr)) return null;
      return {
        id: menu.id,
        name: menu.name,
        category: menu.category,
        price: Number(menu.price),
        description: menu.description || '',
        image_url: menu.image_url || '',
        is_active: Boolean(menu.is_active),
        is_available: Boolean(menu.is_available),
        is_favorite: Boolean(menu.is_favorite),
        ai_reason: String(item.alasan_singkat || 'Dipilih berdasarkan preferensi dan katalog yang tersedia.'),
      };
    })
    .filter(Boolean);

  return {
    recommended_menus: recommendedMenus,
    assistant_message: String(aiData.assistant_message || 'Berikut pilihan dari katalog yang tersedia.'),
    model_used: String(aiData.model_used || 'content_weighted_v1'),
    is_fallback: Boolean(aiData.is_fallback),
    warnings: Array.isArray(aiData.warnings) ? aiData.warnings : [],
  };
};
