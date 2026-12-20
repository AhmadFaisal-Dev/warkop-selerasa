# Kontrak REST API — Rekomendasi Menu

Kontrak ini disepakati sebagai rancangan Fase 1. Implementasi server dibuat pada Fase 3 setelah persetujuan.

## A. Kontrak publik yang dipakai frontend

**POST `/api/v1/recommendations`** (Express)

Request minimum yang kompatibel dengan `PROJECT_SPEC.md`:

```json
{
  "prompt": "Saya ingin minuman dingin, tidak terlalu manis, harga di bawah Rp20.000"
}
```

Request dengan filter eksplisit (semuanya opsional):

```json
{
  "prompt": "Cari minuman yang segar",
  "filters": {
    "kategori": "Non-Kopi",
    "suhu": "Dingin",
    "kemanisan": "Rendah",
    "max_harga": 20000,
    "top_k": 3
  }
}
```

Ketentuan:
- `prompt`: string, minimal 1 karakter non-whitespace, batas disarankan 500 karakter.
- `filters.kategori`: `Kopi | Non-Kopi | Snack | Makanan`.
- `filters.suhu`: `Dingin | Panas | Hangat`.
- `filters.kemanisan`: `Rendah | Sedang | Tinggi`.
- `filters.max_harga`: integer Rupiah, minimum 0.
- `filters.top_k`: integer 1–5, default 3.
- Prompt boleh kosong hanya jika setidaknya satu filter eksplisit valid diberikan; bila frontend selalu mengirim `prompt`, validasi jadi lebih sederhana.

Express mengembalikan envelope standar proyek:

```json
{
  "status": "success",
  "message": "Rekomendasi menu berhasil diproses.",
  "data": {
    "recommended_menus": [
      {
        "id": "<menus.id UUID>",
        "name": "Es Kopi Susu",
        "category": "Kopi",
        "price": 18000,
        "description": "Espresso robusta pilihan dipadu susu segar dan gula aren khas warkop.",
        "image_url": "",
        "is_active": true,
        "is_available": true,
        "is_favorite": true,
        "ai_reason": "Rasanya creamy dan sesuai batas harga yang kamu berikan."
      }
    ],
    "assistant_message": "Ini beberapa pilihan yang paling mendekati preferensimu.",
    "model_used": "content_weighted_v1",
    "is_fallback": false,
    "warnings": []
  }
}
```

`recommended_menus` mempertahankan field menu yang sudah dipakai UI mock. Metadata rekomendasi ditambahkan pada `data`, sehingga client tidak perlu membaca struktur internal AI service.

## B. Kontrak internal backend-ke-AI

**POST `/api/v1/recommend`** (FastAPI)

Request dari Express:

```json
{
  "query_text": "Saya ingin minuman dingin, tidak terlalu manis, harga di bawah Rp20.000",
  "kategori": "Non-Kopi",
  "suhu": "Dingin",
  "kemanisan": "Rendah",
  "max_harga": 20000,
  "top_k": 3,
  "catalog": [
    {
      "menu_id": "<menus.id UUID>",
      "nama_menu": "Es Kopi Susu",
      "kategori": "Kopi",
      "harga_idr": 18000,
      "deskripsi": "Espresso robusta pilihan dipadu susu segar dan gula aren khas warkop.",
      "is_active": true,
      "is_available": true,
      "is_favorite": true,
      "suhu": "Dingin",
      "kemanisan": "Sedang",
      "profil_rasa": ["kopi", "susu", "manis", "creamy"]
    }
  ]
}
```

`catalog` adalah field internal tambahan yang Express bangun dari PostgreSQL pada request-time. Frontend **tidak** boleh mengirim katalog buatan sendiri. Jika `catalog` tidak tersedia pada mode pengembangan lokal, AI service dapat menggunakan snapshot CSV dummy; produksi sebaiknya mensyaratkan katalog live dari backend.

Catatan skema: tabel `menus` saat ini belum mempunyai atribut suhu/kemanisan/profil rasa. Field tersebut baru boleh diteruskan setelah tim menyetujui penyimpanan `ai_attributes` (misalnya JSONB opsional) atau sidecar metadata yang dipetakan dengan UUID. Sampai saat itu, jangan mengarang nilai dari query DB; filter atribut yang belum tervalidasi harus dibiarkan tidak aktif atau menghasilkan peringatan yang jelas.

FastAPI mengembalikan:

```json
{
  "recommendations": [
    {
      "menu_id": "<menus.id UUID>",
      "nama_menu": "Es Kopi Susu",
      "kategori": "Kopi",
      "harga_idr": 18000,
      "score": 0.91,
      "alasan_singkat": "Profil creamy dan harga sesuai dengan batas yang diminta."
    }
  ],
  "assistant_message": "Berikut pilihan yang paling sesuai dengan preferensimu.",
  "model_used": "content_weighted_v1",
  "is_fallback": false,
  "warnings": []
}
```

`score` adalah skor ranking internal (rentang 0–1 setelah normalisasi), bukan rating atau probabilitas pembelian.

## C. Health check AI service

**GET `/health`**

```json
{
  "status": "ok",
  "service": "warkop-selerasa-ai",
  "service_version": "0.1.0",
  "model_version": "phase2-pending",
  "dataset_ready": true,
  "catalog_source": "dummy_snapshot"
}
```

Health check harus tetap dapat mengindikasikan service hidup meskipun LLM belum tersedia; status kesiapan dataset dan model disajikan terpisah.

## D. HTTP status & error behavior

| Kasus | FastAPI | Perilaku melalui Express |
|---|---:|---|
| Input valid + kandidat ditemukan | 200 | `status=success`, rekomendasi tampil. |
| Input valid + tidak ada kandidat | 200 | `recommended_menus=[]`, `assistant_message` menjelaskan filter terlalu ketat. UI menampilkan state `empty`. |
| LLM timeout/kuota/API error | 200 setelah fallback internal | `is_fallback=true`, `warnings` berisi kode ringkas; UI tetap menampilkan rekomendasi rule-based. |
| Input tidak valid | 422 | Express ubah menjadi 400 dengan envelope `status=fail` dan pesan Indonesia yang aman. |
| AI service tidak dapat dijangkau | fallback di Express jika fallback lokal tersedia; selain itu 503 | Frontend menampilkan error/fallback dan tetap menyediakan katalog. |

Jangan masukkan API key, stack trace, atau detail provider ke respons publik.

## E. Prinsip anti-halusinasi

1. LLM hanya menerima katalog kandidat yang tersedia pada request saat itu.
2. Ranking dan hard constraints ditentukan kode, bukan teks bebas dari LLM.
3. Backend mencocokkan kembali `menu_id`, `nama_menu`, dan `harga_idr` terhadap katalog PostgreSQL.
4. Item yang tidak ada, tidak aktif, tidak tersedia, atau berubah harga dibuang; item tidak boleh diperbaiki dengan menebak.
5. `alasan_singkat` dan `assistant_message` tidak boleh menambahkan atribut menu yang tidak ada di katalog.
6. Bila LLM gagal, template deterministik digunakan dan `is_fallback=true`.

## F. Kesesuaian nama field

| Area | Field |
|---|---|
| Browser → Express | `prompt`, `filters` |
| Express → FastAPI | `query_text`, `kategori`, `suhu`, `kemanisan`, `max_harga`, `top_k`, `catalog` |
| FastAPI → Express | `menu_id`, `nama_menu`, `kategori`, `harga_idr`, `score`, `alasan_singkat`, `assistant_message`, `model_used`, `is_fallback`, `warnings` |
| Express → Browser | envelope standar + `data.recommended_menus` dengan field menu yang telah digunakan UI |

Kontrak ini menjaga kompatibilitas dengan `PROJECT_SPEC.md` dan mock `getMenuRecommendations()` saat ini.
