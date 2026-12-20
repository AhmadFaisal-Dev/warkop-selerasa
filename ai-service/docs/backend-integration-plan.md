# Catatan Integrasi Backend — untuk tim Full-Stack

Dokumen ini adalah rencana integrasi, bukan patch ke repositori Full-Stack. Implementasi dilakukan pada Fase 3 setelah kontrak disetujui.

## Temuan codebase yang perlu dipertahankan

1. Frontend menggunakan satu service HTTP terpusat: `client/src/services/api.js`.
2. Fungsi mock saat ini bernama `getMenuRecommendations(prompt, options = {})` dan mengembalikan `data.recommended_menus`.
3. Express mendaftarkan route auth, menus, dan orders pada `server/src/app.js`; route rekomendasi belum terpasang.
4. PostgreSQL tabel `menus` mempunyai UUID `id`, `name`, `category`, `price`, `description`, `image_url`, `is_active`, `is_available`, `is_favorite`.
5. Kategori database dibatasi ke `Kopi`, `Non-Kopi`, `Snack`, `Makanan`.

## Rencana perubahan pada Fase 3

- Tambahkan validator Joi untuk `POST /api/v1/recommendations` (`prompt` dan filter opsional).
- Tambahkan route/controller/service rekomendasi pada Express. Controller mengikuti pola respons `status/message/data` yang sudah dipakai controller menu.
- Service Express mengambil katalog `menus` dari PostgreSQL dengan hard filter `is_active=true AND is_available=true`, lalu memanggil FastAPI melalui URL environment `AI_SERVICE_URL`.
- Express memetakan ID/kategori/nama/harga katalog ke kontrak internal AI (`menu_id`, `nama_menu`, `kategori`, `harga_idr`) dan mengirim katalog tersebut dalam body request. Atribut suhu/kemanisan/profil rasa belum tersedia pada skema DB saat ini; diperlukan keputusan additive `ai_attributes JSONB` atau sidecar metadata ber-ID UUID sebelum filter tersebut dapat dipakai untuk katalog produksi.
- Express memvalidasi ulang item yang dikembalikan AI ke hasil query PostgreSQL. Field `id`, `name`, `category`, `price`, `description`, `image_url`, `is_active`, `is_available`, `is_favorite` diisi dari PostgreSQL, bukan dari LLM. `ai_reason` berasal dari penjelasan terverifikasi/hasil template.
- Respons public mempertahankan `data.recommended_menus`, `data.assistant_message`, `data.model_used`, `data.is_fallback`, dan `data.warnings`.
- Pertahankan `getMenuRecommendations()` sebagai pintu tunggal frontend; ganti implementasi mock menjadi `apiRequest('/recommendations', ...)` setelah endpoint Express tersedia.

## Contoh proxy Express (rancangan, belum dipasang)

```js
const aiResponse = await fetch(`${process.env.AI_SERVICE_URL}/api/v1/recommend`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  signal: AbortSignal.timeout(8000),
  body: JSON.stringify({
    query_text: prompt,
    kategori: filters?.kategori,
    suhu: filters?.suhu,
    kemanisan: filters?.kemanisan,
    max_harga: filters?.max_harga,
    top_k: filters?.top_k ?? 3,
    catalog: activeAvailableMenus.map((menu) => ({
      menu_id: menu.id,
      nama_menu: menu.name,
      kategori: menu.category,
      harga_idr: menu.price,
      deskripsi: menu.description,
      is_active: menu.is_active,
      is_available: menu.is_available,
      is_favorite: menu.is_favorite,
      // Atribut suhu/manis/rasa hanya dikirim setelah dikonfirmasi atau
      // secara eksplisit diberi provenance asumsi untuk fallback dummy.
    })),
  }),
});
```

Kode ini hanya contoh alur; mapping data lengkap, fallback, error handler, dan schema Joi akan ditulis serta diuji pada Fase 3, bukan ditempelkan ke source sekarang.

## State UI yang perlu ditangani

| State | Kondisi | Perilaku UI |
|---|---|---|
| `loading` | Request berjalan | Nonaktifkan tombol submit dan tampilkan indikator proses. |
| `success` | Ada rekomendasi | Render daftar dari `data.recommended_menus`. |
| `empty` | Rekomendasi kosong | Sampaikan bahwa filter terlalu spesifik; tetap tampilkan tautan/katalog menu. |
| `fallback` | `is_fallback=true` | Render rekomendasi deterministik dan beri keterangan singkat bahwa asisten memakai mode cadangan. |
| `error` | Express tidak dapat memberi hasil | Jangan crash; beri pesan, tombol coba lagi, dan arahkan pelanggan melihat katalog. |

## Validasi kasir — terpisah dari fitur rekomendasi

Saat membuat order, Express wajib menolak `quantity` kosong, nol, negatif, non-angka, atau item menu yang tidak ada/tidak aktif/tidak tersedia. Harga satuan, subtotal, dan total dihitung ulang di server dari PostgreSQL; jangan mempercayai harga yang dikirim browser. Ini selaras dengan catatan kontrak pesanan pada `PROJECT_SPEC.md`.
