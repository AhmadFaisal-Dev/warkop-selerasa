# Warkop Selerasa — AI Service

Komponen rekomendasi menu untuk Capstone Asah 2026, Tim A26-CS074.

## Fase 3 — FastAPI model serving

Service ini menyediakan rekomendasi dari katalog yang dikirim Express. Untuk development lokal, service dapat memakai `data/menu_catalog_dummy.csv` yang berstatus `DUMMY_SEMENTARA`; atribut suhu, kemanisan, dan profil rasa di CSV berstatus `ASSUMED_FOR_TESTING`.

### Model aktif

- `content_weighted_v1`: TF-IDF cosine similarity (65%) + Jaccard profil rasa (35%).
- Model aktif dipilih sebagai baseline yang lebih sederhana karena evaluasi Fase 2 pada dataset sintetis menghasilkan Precision@3 yang sama dengan konfigurasi hybrid. Hybrid tidak digunakan saat serving karena behavioral prior berasal dari transaksi sintetis dan bukan histori nyata pelanggan.
- Hard constraints selalu diterapkan sebelum ranking: menu harus aktif, tersedia, sesuai kategori/harga, dan atribut suhu/kemanisan harus benar-benar tersedia jika diminta.

### LLM

Gemini API hanya digunakan untuk:
1. Mengekstrak preferensi bahasa alami menjadi field terstruktur.
2. Menyusun assistant message dan alasan kandidat berdasarkan kandidat katalog yang sudah diranking.

LLM tidak memilih, menciptakan, atau menjadi sumber kebenaran menu/harga. Nama/ID/harga pada respons dibangun dari kandidat katalog. Item penjelasan yang `menu_id`, nama, atau harganya tidak cocok akan ditolak. Jika LLM tidak dikonfigurasi, timeout, kuota habis, atau gagal, parsing dan penjelasan deterministik digunakan.

### Instalasi dan run

Lihat [`docs/phase3-local-run.md`](docs/phase3-local-run.md).

```bash
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Salin `.env.example` menjadi `.env`, lalu jalankan:

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- Health: `GET http://127.0.0.1:8000/health`
- Swagger: `http://127.0.0.1:8000/docs`
- Recommend: `POST http://127.0.0.1:8000/api/v1/recommend`

### Contoh request lokal

```json
{
  "query_text": "Saya ingin minuman dingin, tidak terlalu manis, harga di bawah Rp20.000",
  "top_k": 3
}
```

Jika `catalog` tidak dikirim, snapshot CSV dipakai hanya bila `ALLOW_DUMMY_CATALOG=true`. Produksi wajib mengirim `catalog` live dari Express dan mengatur `ALLOW_DUMMY_CATALOG=false`.

### Respons

```json
{
  "recommendations": [
    {
      "menu_id": "menu-05",
      "nama_menu": "Matcha Latte Dingin",
      "kategori": "Non-Kopi",
      "harga_idr": 20000,
      "score": 0.31,
      "alasan_singkat": "Kategori ..."
    }
  ],
  "assistant_message": "Aku menemukan pilihan dari katalog yang tersedia.",
  "model_used": "content_weighted_v1",
  "is_fallback": true,
  "warnings": ["LLM_NOT_CONFIGURED: deterministic preference parser active"]
}
```

Nilai di atas ilustrasi format, bukan klaim hasil setiap request.

### Tests

```bash
pytest -q
```

Pengujian meliputi health, request valid, input kosong/tidak valid, hasil kosong, menu halusinasi/harga mismatch, dan simulasi timeout LLM.

### Security & deployment

- API key Gemini hanya pada `LLM_API_KEY` di `.env` atau secret hosting.
- Jangan commit `.env`; `.gitignore` sudah mengabaikannya.
- Opsional tetapi disarankan: set `AI_SERVICE_TOKEN` untuk komunikasi Express ↔ FastAPI. Express mengirim header `X-AI-Service-Token`.
- `ALLOW_DUMMY_CATALOG=false` wajib di produksi.
- Frontend hanya memanggil Express, bukan FastAPI atau Gemini.
- Deploy Dockerfile di Render atau platform setara; gunakan port environment `PORT`.

### Batasan

- Dataset preferensi dan transaksi untuk eksperimen adalah sintetis.
- Katalog CSV bersifat sementara, bukan katalog final terkonfirmasi UMKM.
- Atribut `suhu`, `kemanisan`, `profil_rasa` pada snapshot merupakan asumsi pengujian. Untuk produksi, tim harus memperoleh konfirmasi UMKM dan menambahkan metadata ber-ID menu pada database/sidecar sebelum filter atribut tersebut dipakai.
- Behavioral popularity dari transaksi sintetis tidak diaktifkan untuk rekomendasi produksi.
- AI Service tidak mengelola pesanan, pembayaran, stok, akun pelanggan, atau data pribadi.

### Express integration

Lihat [`docs/express-proxy-example.md`](docs/express-proxy-example.md). Itu merupakan panduan mapping, bukan perubahan otomatis ke source `server/`; sebelum mengedit router/controller aktual, cocokkan pola file pada branch repository tim.
