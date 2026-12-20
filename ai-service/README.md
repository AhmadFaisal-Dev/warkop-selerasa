# Warkop Selerasa — AI Service (Fase 1)

Komponen rekomendasi menu untuk Capstone Asah 2026, Tim A26-CS074.

> Status: **Fase 1 — arsitektur, kontrak API, dan pipeline data sintetis.** Notebook perbandingan model dan implementasi FastAPI/LLM sengaja belum dibuat. Lanjut ke Fase 2/Fase 3 setelah kontrak dan data awal disetujui.

## Tujuan

Menyediakan rekomendasi menu dari katalog Warkop Selerasa berdasarkan kategori, preferensi suhu, tingkat kemanisan, profil rasa, dan batas harga. Rekomendasi adalah fitur pendukung katalog; bukan pengganti alur pemesanan dan kasir.

## Arsitektur yang dipilih

- Frontend: React/Vite memanggil backend Express melalui `client/src/services/api.js`.
- Backend transaksi dan katalog: Node.js + Express + PostgreSQL.
- AI service: FastAPI terpisah di folder ini.
- LLM: Gemini sebagai pilihan utama atau OpenAI alternatif, hanya untuk ekstraksi preferensi dan penjelasan rekomendasi. Pilihan provider final masih perlu dikonfirmasi tim.
- Browser tidak boleh memanggil FastAPI atau LLM secara langsung.

Detail: [`docs/architecture.md`](docs/architecture.md), [`docs/api-contract.md`](docs/api-contract.md), dan [`docs/backend-integration-plan.md`](docs/backend-integration-plan.md).

## Sumber dan transparansi data

`data/menu_catalog_dummy.csv` memakai sembilan menu yang saat ini ada pada mock/seeder repositori web. Data tersebut **DUMMY_SEMENTARA**, bukan katalog final terkonfirmasi UMKM. Kolom suhu, kemanisan, dan profil rasa adalah **ASSUMED_FOR_TESTING** sampai dikonfirmasi Warkop Selerasa.

Generator membuat:

- `data/generated/synthetic_preferences.csv`: 600 preferensi bahasa alami dan label relevansi buatan.
- `data/generated/synthetic_transactions.csv`: baris item dari 900 order sintetis.

Semua data hasil generator diberi label `SYNTHETIC`; tidak menggunakan data pribadi atau mengklaim sebagai histori transaksi pelanggan.

## Jalankan pipeline data

Python 3.10+ disarankan.

```bash
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python data/generate_synthetic_data.py
```

Output default ditulis ke `data/generated/`. Seed default `42`, sehingga output bisa direproduksi.

Ganti sumber katalog dengan CSV baru:

```bash
python data/generate_synthetic_data.py --catalog data/menu_catalog_dummy.csv --preferences 600 --orders 900 --seed 42
```

Setelah data menu UMKM tervalidasi, tim dapat mengganti satu file input CSV dan mengisi atribut tambahannya. Catatan penting: skema PostgreSQL saat ini belum menyimpan atribut suhu/kemanisan/profil rasa; pemetaan atribut ke UUID produksi harus disetujui tim Full-Stack terlebih dahulu. Lihat [`data/data_dictionary.md`](data/data_dictionary.md) untuk definisi setiap kolom dan batas interpretasi.

## Struktur folder

```text
ai-service/
├── app/                         # implementasi FastAPI — Fase 3
├── data/
│   ├── menu_catalog_dummy.csv   # katalog sementara dari mock repo
│   ├── generate_synthetic_data.py
│   ├── generated/
│   │   ├── synthetic_preferences.csv
│   │   └── synthetic_transactions.csv
│   └── data_dictionary.md
├── docs/
│   ├── architecture.md
│   ├── api-contract.md
│   └── backend-integration-plan.md
├── notebooks/                   # EDA & eksperimen — Fase 2
├── tests/                       # pytest — Fase 3
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

## Kontrak API yang disepakati sebagai rancangan

- Public app endpoint (Express): `POST /api/v1/recommendations`, menerima `{ "prompt": "...", "filters": {...} }`.
- Internal AI endpoint (FastAPI): `POST /api/v1/recommend`, menerima `query_text`, filter opsional, dan katalog aktif dari Express.
- AI health: `GET /health`.
- Public response mempertahankan `status/message/data.recommended_menus` agar kompatibel dengan mock frontend saat ini.
- AI response memuat `recommendations[]`, `assistant_message`, `model_used`, `is_fallback`, `warnings`.

Contoh lengkap tersedia di `docs/api-contract.md`.

## Out-of-scope

Tidak membangun RAG/vector database, klasifikasi intent kompleks, payment gateway otomatis/QRIS otomatis, inventory/pemasok/akuntansi, dashboard analitik atau prediksi penjualan, aplikasi mobile terpisah, akun/loyalitas/PII pelanggan, maupun chatbot WhatsApp/Telegram.

## Rencana berikutnya

1. **Fase 2 (menunggu persetujuan):** EDA, feature engineering, baseline weighted content-based vs hybrid content + behavioral, Precision@K (K seragam), dan perturbation/stability tests.
2. **Fase 3 (menunggu Fase 2):** FastAPI, Gemini/OpenAI client, validator katalog, fallback, pytest, Docker/deploy, dan proxy Express.

Jangan mengubah `client/` atau `server/` sebelum kontrak ini disetujui. Jangan commit/push otomatis; developer mengendalikan Git.

## Referensi sumber

- Data menu mock: [client/src/data/dummyMenus.js](https://github.com/AhmadFaisal-Dev/warkop-selerasa/blob/main/client/src/data/dummyMenus.js) dan [server/src/scripts/seed.js](https://github.com/AhmadFaisal-Dev/warkop-selerasa/blob/main/server/src/scripts/seed.js).
- Kontrak dan skema web: [PROJECT_SPEC.md](https://github.com/AhmadFaisal-Dev/warkop-selerasa/blob/main/PROJECT_SPEC.md), [migration PostgreSQL](https://github.com/AhmadFaisal-Dev/warkop-selerasa/blob/main/server/migrations/001_init_schema.sql), dan [client API service](https://github.com/AhmadFaisal-Dev/warkop-selerasa/blob/main/client/src/services/api.js).
- Batasan sumber data dan penggunaan data dummy juga mengacu pada Project Plan Asah 2026 Tim A26-CS074 yang diberikan di percakapan ini.
- Tautan notebook Kaggle yang diberikan belum menampilkan isi notebook melalui pembaca web; metodologi fase eksperimen pada dokumen ini mengikuti enam tahap yang telah dijabarkan dalam instruksi proyek, bukan klaim reproduksi kode notebook tersebut.

## Model Evaluation

### Experimental Setup

- Dataset: Synthetic Preferences
- Random State: 42
- Evaluation: Precision@3
- Test scenario: Same dataset and queries

### Model Comparison

1. Weighted Content-Based Filtering
2. Hybrid Content-Based + Behavioral Popularity

### Evaluation Results

Masukkan hasil eksperimen aktual.

### Selected Model

Jelaskan model yang dipilih beserta alasannya.

### Limitations

Jelaskan keterbatasan penggunaan data sintetis
dan katalog menu sementara.
