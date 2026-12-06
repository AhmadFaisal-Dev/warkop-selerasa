# PROJECT_SPEC.md — Warkop Selerasa (Capstone Asah 2026)

Dokumen ini adalah panduan teknis tunggal untuk struktur kode, kontrak data, rute, dan aturan kerja tim (**Antek Antek Asah**: Faisal, Wafira Marsha Fatiha (Tim Full-Stack)) serta asisten AI (Antigravity IDE).
- **Deadline Akhir:** 20 Desember 2026
- **Aturan Visual:** Seluruh token warna, tipografi, komponen visual, dan *flat elevation* mengacu penuh pada **`design.md`** (Status: *Design Freeze*). Jangan menduplikasi atau mengubah aturan visual di luar `design.md`.

---

## 1. Ruang Lingkup & Batasan (Scope & Non-Goals)

### Fitur Inti
1. **Katalog Menu Pelanggan (Mobile, Public Read-Only):** Menampilkan daftar menu aktif, filter kategori, dan detail informasi menu.
2. **Asisten Rekomendasi AI (Mobile, Public):** Pelanggan mengetik preferensi rasa/suasana, lalu sistem mengembalikan rekomendasi menu dari katalog aktif (wajib punya *fallback* ramah ke menu favorit jika API gagal/timeout).
3. **Kasir POS, Antrean Barista & Kelola Menu (Desktop, Khusus Staf):** Login kasir, input pesanan 3 kolom, antrean status pesanan (`Menunggu Barista` -> `Selesai`) dengan nomor antrean harian, serta CRUD menu (menggunakan *soft delete*).

### Non-Goals (Dilarang Dibangun)
- Tidak ada keranjang belanja, *checkout*, atau login untuk sisi Pelanggan.
- Tidak ada integrasi *payment gateway* otomatis (pencatatan metode bayar manual oleh kasir).
- Tidak ada manajemen stok bahan baku/inventaris atau laporan akuntansi kompleks.

---

## 2. Tech Stack & Struktur Folder

### Tech Stack Wajib (Ringan & Modular)
- **Frontend (`client/`):** React (Vite), Tailwind CSS (tanpa Bootstrap/MUI/Chakra), `react-router-dom`, native `fetch`.
- **Backend (`server/`):** Node.js, Express.js, PostgreSQL (`pg`), validasi `Joi`, autentikasi `JWT`, ESLint, LLM API (Gemini/Groq).

### Peta Struktur Folder
```text
warkop-selerasa/
├── design.md                   # Aturan visual & UI (Locked)
├── PROJECT_SPEC.md             # Aturan teknis & kontrak data (file ini)
├── client/
│   ├── public/
│   │   └── images/             # 7 foto menu awal dari Figma
│   └── src/
│       ├── components/         # 6 UI Kit dasar + komponen reusable
│       ├── pages/              # 1 file per layar utama
│       ├── services/
│       │   └── api.js          # Pintu tunggal data (mock -> fetch /api/v1/*)
│       ├── utils/              # Helper kecil (mis. formatRupiah)
│       ├── App.jsx             # Definisi rute & proteksi halaman kasir
│       └── main.jsx
└── server/                     # Dibangun di Langkah 6
    └── src/
        ├── config/
        ├── controllers/
        ├── middlewares/
        ├── routes/
        ├── services/
        └── validators/
```

---

## 3. Kontrak Data (PostgreSQL & Mock Data — Wajib Identik)

Gunakan penamaan **`snake_case`** secara konsisten di database, response API, dan *mock data* frontend.

1. **`users`**
   - `id` (string/UUID), `email` (string, unique), `password_hash` (string — jangan pernah dikirim ke frontend), `role` (string, default `'kasir'`).
2. **`menus`**
   - `id` (string/UUID), `name` (string), `category` (string), `price` (integer, contoh: `18000` — diformat jadi `Rp18.000` hanya di UI), `description` (string), `image_url` (string, contoh: `'/images/kopi-susu.jpg'`), `is_active` (boolean, default `true` untuk *soft delete*).
3. **`orders`**
   - `id` (string/UUID), `queue_number` (integer, reset harian mulai dari `1`), `customer_label` (string), `payment_method` (string), `notes` (string, opsional), `total_amount` (integer), `status` (string: hanya `'Menunggu Barista'` atau `'Selesai'`), `created_at` (ISO timestamp).
4. **`order_items`**
   - `id` (string/UUID), `order_id` (FK -> `orders.id`), `menu_id` (FK -> `menus.id`), `quantity` (integer), `unit_price` (integer), `subtotal` (integer).
5. **`ai_history`**
   - `id` (string/UUID), `user_prompt` (string), `recommended_menus` (JSONB array menu rekomendasi), `created_at` (ISO timestamp).

---

## 4. Kontrak API (`/api/v1/*`) & Strategi Frontend-First

### Pola `client/src/services/api.js`
- **Dilarang** menaruh data *dummy* di dalam file `pages/` atau `components/`. Semua transaksi data wajib melewati `client/src/services/api.js`.
- Seluruh fungsi di `api.js` wajib berbentuk **`async`** (mengembalikan *Promise*) sejak fase *mock*, agar halaman React sudah siap menangani status *loading* dan *error* sebelum backend terhubung.
- Format respons standar backend: `{ status: 'success' | 'fail', message: string, data: object | array }`.

### Daftar Endpoint Utama
| Modul | Method & Endpoint | Akses | Catatan |
| :--- | :--- | :--- | :--- |
| Menu Publik | `GET /api/v1/menus` | Publik | Hanya mengembalikan menu dengan `is_active = true` |
| Rekomendasi AI | `POST /api/v1/recommendations` | Publik | Kirim `{ prompt }`; fallback ke menu favorit jika LLM gagal/timeout |
| Login Kasir | `POST /api/v1/auth/login` | Publik | Kembalikan JWT token (fase *mock*: simpan token dummy di `localStorage`) |
| Buat Pesanan | `POST /api/v1/orders` | Kasir (JWT) | Backend wajib hitung ulang `unit_price`, `subtotal`, & `total_amount` |
| Daftar Antrean | `GET /api/v1/orders` | Kasir (JWT) | Filter status `'Menunggu Barista'` / `'Selesai'` |
| Selesaikan Antrean | `PATCH /api/v1/orders/:id/status` | Kasir (JWT) | Ubah status `'Menunggu Barista'` -> `'Selesai'` |
| Kelola Menu | `POST`, `PUT`, `DELETE /api/v1/menus/:id` | Kasir (JWT) | `DELETE` melakukan *soft delete* (`is_active = false`) |

---

## 5. Peta Rute & Proteksi Halaman

| Rute URL | Layar Figma | Target Layar | Akses |
| :--- | :--- | :--- | :--- |
| `/` | `01-Katalog-Pelanggan - v2` | Mobile (`max-w-[430px]`) | Publik |
| `/rekomendasi` | `02-Rekomendasi-AI - v2` | Mobile (`max-w-[430px]`) | Publik |
| `/login` | `00-Login-Kasir` | Desktop (`1280px+`) | Publik |
| `/kasir` | `03-Halaman-Kasir` + `03B-Modal-Tambah-Menu` | Desktop (`1280px+`) | Terkunci (Kasir) |
| `/antrean` | `04-Antrean-Barista` | Desktop (`1280px+`) | Terkunci (Kasir) |
| `/kelola-menu` | `05-Katalog-Kasir` + Modal `05B` & `05C` | Desktop (`1280px+`) | Terkunci (Kasir) |

- Pengguna belum login yang membuka `/kasir`, `/antrean`, atau `/kelola-menu` otomatis diarahkan ke `/login`.

---

## 6. Aturan Kerja Tim, Git & Pagar AI (Antigravity)

### Alur Git Tim
- **Dilarang *push* langsung ke `main`.** Branch `main` hanya untuk kode yang sudah berjalan normal.
- Buat branch kecil per fitur dengan format: `feat/init-client`, `feat/ui-kit`, `feat/katalog-pelanggan`, `fix/nama-bug`.
- Lakukan *commit* kecil yang jelas per langkah dan buka *Pull Request* / review singkat bersama tim sebelum *merge*.

### Aturan Wajib Asisten AI
1. **Baca Konteks Dulu:** Selalu patuhi `design.md` (visual) dan `PROJECT_SPEC.md` (teknis).
2. **Konfirmasi 2 Tahap:** Selalu paparkan rencana file/struktur dulu dan tunggu persetujuan `"lanjut"` sebelum menulis kode.
3. **Eksekusi Bertahap (Bottom-Up):** Bangun Pondasi -> 6 UI Kit (`Button`, `Input`, `StatusBadge`, `MenuCard`, `Sidebar`, `Modal`) -> 1 layar per sesi.
4. **Kendali Git di Tangan Developer:** Dilarang menjalankan perintah Git (`add`, `commit`, `push`, `checkout`, `merge`) secara otomatis; cukup beri tahu developer kapan titik yang pas untuk melakukan *commit*.
5. **Dilarang Berimprovisasi Liar:** Jangan menginstal *package* tambahan, mengubah nama kolom kontrak data, atau menambah fitur di luar *scope* tanpa izin eksplisit.
6. **Penjelasan Ringkas:** Jelaskan setiap kode baru lewat alur **Input -> Proses -> Output** serta penjelasan singkat konsep JS/React dasar bila muncul.