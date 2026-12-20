# Data Dictionary — Warkop Selerasa AI

## Provenance & label

| Dataset | Label | Makna |
|---|---|---|
| `menu_catalog_dummy.csv` | `DUMMY_SEMENTARA` | Nilai nama/kategori/harga/deskripsi diambil dari mock menu yang saat ini ada di repositori web. Belum boleh dianggap data katalog final yang telah disetujui UMKM. |
| Kolom `temperature_profile`, `sweetness_level`, `flavor_profile` | `ASSUMED_FOR_TESTING` | Atribut tambahan untuk eksperimen; merupakan asumsi berdasarkan nama/deskripsi, bukan hasil konfirmasi pemilik. Perlu diverifikasi sebelum digunakan untuk rekomendasi produksi. |
| `synthetic_preferences.csv` | `SYNTHETIC` | Preferensi dan label relevansi dibangkitkan generator dengan aturan simulasi, bukan berasal dari responden nyata. |
| `synthetic_transactions.csv` | `SYNTHETIC` | Baris item transaksi sintetis untuk uji matriks interaksi; bukan salinan nota atau histori penjualan Warkop Selerasa. |

**Seed default:** `42`. **Dataset version:** `phase1-v1`. Generator memakai NumPy `default_rng` dan tidak membutuhkan identitas pribadi. Jangan menyebut data sintetis sebagai pola perilaku pelanggan sebenarnya.

## `menu_catalog_dummy.csv`

| Kolom | Tipe | Definisi |
|---|---|---|
| `menu_id` | string | ID menu dari data mock saat ini (`menu-01` ...). Saat catalog berasal dari PostgreSQL, gunakan nilai `menus.id` (UUID) apa adanya. |
| `name` | string | Nama menu. |
| `category` | string | Kategori repo saat ini: `Kopi`, `Non-Kopi`, `Snack`, `Makanan`. |
| `price_idr` | integer | Harga dalam Rupiah, tanpa pemisah ribuan. |
| `description` | string | Deskripsi singkat menu yang ada pada mock. |
| `image_url` | string | URL/path gambar; kosong pada mock saat ini. |
| `is_active` | boolean | Status aktif dari katalog. Menu nonaktif tidak boleh direkomendasikan. |
| `is_available` | boolean | Ketersediaan saat ini; menu tidak tersedia tidak boleh direkomendasikan. |
| `is_favorite` | boolean | Flag favorit yang ada pada mock/seed repo, bukan bukti statistik penjualan. |
| `temperature_profile` | enum | Asumsi suhu penyajian: `Dingin`, `Panas`, atau `Hangat`. |
| `sweetness_level` | enum | Asumsi tingkat manis: `Rendah`, `Sedang`, `Tinggi`, atau `Tidak_Berlaku`. |
| `flavor_profile` | string | Kata kunci rasa dipisahkan karakter `|`; atribut asumsi untuk eksperimen. |
| `data_status` | string | Label provenance baris. Sekarang semua `DUMMY_SEMENTARA`. |
| `attribute_source` | string | Penanda asal atribut tambahan; sekarang `ASSUMED_FOR_TESTING`. |

## `synthetic_preferences.csv`

| Kolom | Tipe | Definisi |
|---|---|---|
| `preference_id` | string | ID preferensi sintetis unik. |
| `synthetic_persona_id` | string | ID persona buatan, bukan ID pelanggan nyata. |
| `query_text` | string | Kalimat preferensi bahasa Indonesia yang dibangkitkan dari kolom terstruktur. |
| `kategori` | string | Kategori yang diminta; string kosong berarti tidak ditentukan. |
| `suhu` | string | Preferensi suhu; string kosong berarti tidak ditentukan. |
| `kemanisan` | string | Preferensi tingkat manis; string kosong berarti tidak ditentukan. |
| `max_harga` | integer | Batas harga maksimum dalam Rupiah. |
| `price_tier` | enum | `LT_15000`, `15000_25000`, atau `GT_25000`, berdasarkan batas maksimum. |
| `preferred_flavors_json` | JSON string | Daftar rasa yang disukai dalam simulasi. |
| `target_menu_id` | string | Menu target pilihan simulator untuk satu contoh preferensi. |
| `relevant_menu_ids_json` | JSON string | Label relevansi sintetis berdasarkan filter dan irisan atribut rasa. Ini adalah ground truth buatan untuk eksperimen, bukan label hasil survei. |
| `data_status` | string | Selalu `SYNTHETIC`. |
| `label_source` | string | Selalu `SIMULATED_PREFERENCE_RULES`. |
| `dataset_version` | string | Versi dataset generator. |
| `random_seed` | integer | Seed yang dipakai saat pembuatan. |

## `synthetic_transactions.csv`

Satu baris merepresentasikan **satu item dalam satu order**. Kolom `order_total_idr` diulang pada setiap item yang memiliki `transaction_id` sama; jangan menjumlahkan kolom itu antarbaris.

| Kolom | Tipe | Definisi |
|---|---|---|
| `transaction_id` | string | ID order sintetis (`syn-order-*`). |
| `synthetic_persona_id` | string | Persona anonim buatan; tidak mengacu ke pelanggan aktual. |
| `item_number` | integer | Urutan item dalam satu order. |
| `menu_id` | string | ID menu dari katalog dummy. |
| `quantity` | integer | Jumlah item sintetis, minimal 1. |
| `unit_price_idr` | integer | Harga satuan dari katalog dummy. |
| `line_total_idr` | integer | `quantity × unit_price_idr`. |
| `order_total_idr` | integer | Total seluruh line item dalam order. |
| `payment_method` | enum | `Cash` atau `QRIS`, dibangkitkan secara acak dengan probabilitas terkontrol. |
| `created_at` | ISO timestamp | Timestamp simulasi pada rentang tetap mulai 1 Oktober 2026. |
| `data_status` | string | Selalu `SYNTHETIC`. |
| `sampling_rule` | string | Menjelaskan aturan sampling menu yang dipakai. |
| `dataset_version` | string | Versi dataset generator. |
| `random_seed` | integer | Seed yang dipakai saat pembuatan. |

## Batasan interpretasi

1. Jumlah data yang banyak tidak membuat data ini menjadi data riil.
2. `is_favorite` pada mock bukan statistik transaksi tervalidasi. Generator memberi multiplier kecil pada menu berflag favorit hanya untuk membuat skenario uji yang terkendali.
3. Dua menu pada mock saat ini (`Americano Dingin` dan `Roti Bakar Cokelat Keju`) memiliki `is_available=false`, sehingga tidak disertakan dalam preferensi/transaksi sintetis dan harus dikeluarkan oleh hard filter rekomendasi.
4. Harga menu yang tersedia di katalog sementara berada pada rentang Rp12.000–Rp24.000. Kategori budget `> Rp25.000` tetap dibuat sebagai skenario batas, tetapi tidak berarti ada menu pada tier tersebut.
5. Ganti `menu_catalog_dummy.csv` dengan hasil validasi UMKM setelah tersedia, lalu jalankan ulang generator. Atribut tambahan tetap harus dikonfirmasi/diisi; jangan hanya mengganti nama dan harga.
