# Integrasi Express dan Frontend — branch `phase2-ai-recommendation`

File integrasi siap salin tersedia di `integrations/`.

## Temuan branch saat ini

- `server/src/app.js` mendaftarkan `/api/v1/auth`, `/api/v1/menus`, dan `/api/v1/orders`.
- Pola controller: `server/src/controllers/menuController.js` dan `orderController.js`.
- Database pool: `server/src/config/db.js` mengekspor `pool` sebagai default.
- Tabel `menus` saat ini memiliki `id`, `name`, `category`, `price`, `description`, `image_url`, `is_active`, `is_available`, dan `is_favorite`; atribut suhu/kemanisan/profil rasa belum ada.
- Frontend `client/src/services/api.js` memiliki mock `getMenuRecommendations(prompt, options={})` dan sudah memakai `apiRequest`.

## File yang disalin ke repository web

Salin seluruh isi `integrations/express/server/src/` ke folder `server/src/` pada repository utama sehingga menghasilkan:

```text
server/src/
├── controllers/recommendationController.js
├── routes/recommendationRoutes.js
├── services/recommendationService.js
└── validators/recommendationValidator.js
```

Tambahkan import dan mount dari `integrations/express/app.js.mount-snippet.txt` ke `server/src/app.js`.

Tambahkan nilai dari `integrations/express/env.additions.txt` ke `server/.env` (jangan commit file `.env`). `AI_SERVICE_TOKEN` harus sama dengan `AI_SERVICE_TOKEN` di `ai-service/.env`.

Pada `client/src/services/api.js`, ganti implementasi mock `getMenuRecommendations()` dengan fungsi di `integrations/client/getMenuRecommendations.replacement.js`. Jangan menghapus helper `apiRequest` atau import yang masih dipakai fungsi lain.

## Catatan batasan atribut

Database saat ini belum menyimpan suhu, kemanisan, dan profil rasa. Service proxy tidak mengirim nilai asumsi. Karena itu filter atribut tersebut akan menghasilkan tidak ada kandidat sampai tim UMKM/Data Science mengonfirmasi nilai dan tim Full-Stack menambah metadata ber-ID menu pada PostgreSQL atau sidecar yang setara. Kategori dan batas harga dapat digunakan sekarang.

## Tes manual integrasi

1. Jalankan PostgreSQL dan seed database seperti biasa.
2. Jalankan FastAPI pada port 8000.
3. Jalankan Express pada port 5000.
4. Kirim `POST http://localhost:5000/api/v1/recommendations` dengan:

```json
{
  "prompt": "Saya ingin menu kopi dengan harga di bawah Rp20.000",
  "filters": { "kategori": "Kopi", "max_harga": 20000, "top_k": 3 }
}
```

5. Pastikan respons envelope mempunyai `data.recommended_menus` dan setiap item berasal dari hasil query PostgreSQL.
6. Matikan FastAPI untuk memastikan Express mengembalikan error 503 yang aman; halaman katalog tetap harus bisa digunakan.

Catatan: patch ini disiapkan untuk struktur branch yang diperiksa, tetapi belum dipasang atau di-commit ke repository GitHub pengguna.
