# Catatan Sumber dan Provenance

## Kode Warkop Selerasa

Data awal pada `data/menu_catalog_dummy.csv` diturunkan dari mock/seeder di repositori publik berikut (diperiksa 20 Desember 2026):

- `client/src/data/dummyMenus.js`: nama, kategori, harga, deskripsi, ID mock, status aktif/tersedia/favorit.
- `server/src/scripts/seed.js`: nilai seed menu awal yang digunakan pada sisi server.
- `server/migrations/001_init_schema.sql`: bentuk tabel PostgreSQL `menus` dan kolom yang tersedia.
- `server/src/app.js`: daftar route Express yang saat ini didaftarkan.
- `client/src/services/api.js`: fungsi mock rekomendasi serta format `data.recommended_menus`.
- `PROJECT_SPEC.md`: stack, kontrak API publik, dan batas integrasi frontend/backend.

Sumber repo: https://github.com/AhmadFaisal-Dev/warkop-selerasa

## Project Plan Asah 2026

Project Plan Tim A26-CS074 menyatakan bahwa data menu perlu dikumpulkan dan dikonfirmasi kepada UMKM; bila data preferensi belum tersedia, data dummy dapat digunakan untuk pengujian dengan label, sumber, dan keterbatasan yang jelas. Data preferensi/transaksi pelanggan riil tidak diasumsikan tersedia. Karena itu katalog dari mock repo tetap diberi label `DUMMY_SEMENTARA`, dan dua dataset generator diberi label `SYNTHETIC`.

## Kaggle notebook

Referensi yang diberikan: https://www.kaggle.com/code/shiratoriseto/starbucks-personalized-recommendation-engine

Isi notebook tersebut tidak dapat dibaca melalui akses halaman yang tersedia. Fase 1 tidak mengasumsikan detail kode, dataset, atau metrik yang tidak dapat diverifikasi. Tahapan yang disiapkan mengikuti ringkasan enam tahap yang disertakan dalam brief proyek.

## Atribut tambahan yang diasumsikan

`temperature_profile`, `sweetness_level`, dan `flavor_profile` tidak ditemukan dalam skema `menus` yang saat ini dipublikasikan. Nilainya di CSV disusun hanya untuk menguji alur pengolahan dan karena itu memiliki `attribute_source=ASSUMED_FOR_TESTING`. Atribut ini harus dikonfirmasi UMKM atau diganti sebelum dipakai pada sistem rekomendasi produksi.
