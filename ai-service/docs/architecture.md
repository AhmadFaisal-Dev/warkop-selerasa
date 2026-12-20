# Arsitektur Fase 1 — Warkop Selerasa AI

## Keputusan utama

Layanan rekomendasi ditempatkan sebagai **Python FastAPI service terpisah** di folder `ai-service/`. Integrasi dari browser tetap melewati backend Node.js/Express yang sudah ada.

```text
Pelanggan (React/Vite)
        |
        | POST /api/v1/recommendations { prompt, filters? }
        v
Backend Warkop (Express + Joi + PostgreSQL)
        |
        | internal HTTP request + katalog aktif dari PostgreSQL
        v
AI Service (FastAPI)
   |        |         |
   |        |         +--> Gemini/OpenAI: ekstraksi preferensi + penjelasan
   |        +------------> model ranking (fase 2)
   +---------------------> validator katalog + fallback deterministik
        |
        v
Backend Express mengembalikan envelope API yang sudah dipakai client
        |
        v
React menampilkan recommended_menus / empty / fallback
```

## Mengapa pola ini dipilih

- `client/src/services/api.js` sudah menjadi pintu tunggal HTTP frontend dan saat ini mengimplementasikan mock `getMenuRecommendations()` dengan payload `data.recommended_menus`. UI tidak perlu berbicara langsung dengan Gemini/OpenAI/FastAPI.
- `server/` sudah memakai Node.js, Express, PostgreSQL (`pg`), Joi, dan JWT. Express menjadi boundary publik, pemilik koneksi database, dan tempat validasi ulang data katalog.
- FastAPI melayani model dan dokumentasi otomatis `/docs`; layanan Python tidak perlu menggantikan backend transaksi kasir.
- Kunci LLM hanya berada di environment AI service; tidak ada API key yang dikirim ke browser atau dimasukkan ke repo.

## Tanggung jawab komponen

| Komponen | Tanggung jawab |
|---|---|
| React/Vite | Mengirim prompt melalui `getMenuRecommendations()`; mengelola status `loading`, `success`, `empty`, dan `error/fallback`. |
| Express `POST /api/v1/recommendations` | Memvalidasi `{ prompt, filters? }` dengan Joi; mengambil katalog aktif dan tersedia; meneruskan request ke FastAPI; mengubah hasil ke response envelope frontend. |
| FastAPI `POST /api/v1/recommend` | Validasi schema, normalisasi preferensi terstruktur, menerapkan hard constraints, menjalankan ranking model, dan menghasilkan response yang konsisten. |
| LLM client (fase 3) | Hanya mengekstrak preferensi bahasa alami dan menyusun penjelasan dari kandidat yang sudah lolos ranking. Tidak memilih/menciptakan katalog atau mengarang harga. |
| Validator backend (fase 3) | Memvalidasi setiap `menu_id`, nama dan harga rekomendasi terhadap katalog aktif/tersedia dari PostgreSQL. |
| Dataset fase 1 | Menyediakan katalog dummy berlabel dan data preferensi/transaksi sintetis untuk pengembangan/eksperimen. |

## Katalog yang dipakai saat inference

Sumber kebenaran produksi adalah tabel `menus` di PostgreSQL, bukan CSV dummy. Untuk menghindari rekomendasi dari snapshot yang kedaluwarsa, Express akan mengirimkan daftar menu aktif dan tersedia sebagai payload internal `catalog` ke FastAPI pada setiap request. Field `catalog` adalah ekstensi komunikasi internal backend-ke-AI; tidak perlu diminta dari browser.

FastAPI tetap dapat berjalan lokal tanpa backend dengan membaca `data/menu_catalog_dummy.csv` sebagai snapshot sementara. Snapshot harus diganti dengan data terkonfirmasi sebelum demonstrasi final.

### Atribut AI dan skema PostgreSQL

Skema `menus` yang ada belum memiliki kolom suhu, kemanisan, atau profil rasa. Karena itu, nilai enrichment tidak boleh dianggap sudah tersedia di query PostgreSQL saat ini. Sebelum produksi, tim Full-Stack perlu menyetujui salah satu penyimpanan: (a) kolom opsional `ai_attributes JSONB` pada tabel `menus` melalui migration tambahan, atau (b) metadata sidecar yang dikelola dan disinkronkan dengan ID UUID menu. Rekomendasi arsitektur adalah opsi (a) karena atribut melekat pada item menu dan ikut perubahan katalog; ini **belum diterapkan** pada Fase 1. Jika tidak ada atribut yang tervalidasi, fitur suhu/kemanisan harus diperlakukan sebagai unknown dan tidak boleh ditebak oleh model.

## Hard constraints — urutan proses

1. Bentuk katalog kandidat dari menu yang `is_active=true` dan `is_available=true`.
2. Terapkan batas harga maksimum, kategori, suhu, dan tingkat kemanisan jika parameter tersedia.
3. Jalankan ranking hanya pada kandidat yang tersisa.
4. Validasi final bahwa setiap ID, nama, kategori, dan harga ada pada katalog input yang sama.
5. Bila kandidat kosong, kirim respons `success` dengan daftar rekomendasi kosong dan pesan yang membantu pelanggan membuka katalog.
6. Bila LLM gagal/timeout/kuota habis, tetap gunakan ranking deterministik dan penjelasan berbasis template; tandai `is_fallback=true` dan isi `warnings`.

## Model yang akan dibandingkan pada Fase 2 (belum diimplementasikan)

- Model 1: weighted content-based scoring sebagai baseline, memadukan kesesuaian filter dan fitur teks/atribut menu.
- Model 2: hybrid content + behavioral scoring dari interaksi sintetis. Evaluasi harus menjelaskan bahwa sinyal perilaku berasal dari simulator, bukan pembelian riil.

Kedua model akan memakai split/skenario uji dan label relevansi sintetis yang sama. Nilai `K` untuk Precision@K harus sama (rencana awal `K=3`).

## Kesesuaian dengan repositori saat diperiksa

- `client/`: React 19, Vite, Tailwind CSS v4, `react-router-dom`.
- `server/`: Node.js ESM, Express 5, PostgreSQL melalui `pg`, Joi, JWT.
- `server/src/app.js`: saat ini mendaftarkan `/api/v1/auth`, `/api/v1/menus`, dan `/api/v1/orders`; route rekomendasi belum terdaftar.
- `client/src/services/api.js`: mock rekomendasi masih lokal; fungsi mengembalikan `data.recommended_menus`.
- Skema `menus`: `id` UUID, `name`, `category`, `price`, `description`, `image_url`, `is_active`, `is_available`, `is_favorite`.

Fase 3 harus menambah route rekomendasi ke Express, bukan membuat frontend memanggil FastAPI langsung. Tidak ada file frontend/backend existing yang diubah pada Fase 1.
