# Fase 3 — menjalankan FastAPI lokal

## 1. Instalasi

Dari folder `ai-service`:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

Biarkan `LLM_API_KEY` kosong dahulu untuk menguji mode fallback. `ALLOW_DUMMY_CATALOG=true` hanya untuk pengembangan lokal.

## 2. Jalankan service

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Buka `http://127.0.0.1:8000/docs` dan `http://127.0.0.1:8000/health`.

## 3. Uji rekomendasi tanpa Gemini

```powershell
$body = @{
  query_text = "Saya ingin minuman dingin, tidak terlalu manis, harga di bawah Rp20.000"
  top_k = 3
} | ConvertTo-Json

Invoke-RestMethod -Method Post `
  -Uri "http://127.0.0.1:8000/api/v1/recommend" `
  -ContentType "application/json" `
  -Body $body
```

Expected: HTTP 200. Karena API key kosong, response mencantumkan `is_fallback=true` dan warning `LLM_NOT_CONFIGURED`. Rekomendasi tetap berasal dari katalog dummy dan model content-based.

## 4. Aktifkan Gemini

Buat API key di Google AI Studio: https://aistudio.google.com/apikey

Masukkan ke `.env`:

```env
LLM_PROVIDER=gemini
LLM_API_KEY=YOUR_KEY_HERE
GEMINI_MODEL=gemini-3.8-flash
```

Restart Uvicorn. Jangan commit file `.env`.

Gemini dipakai hanya untuk ekstraksi preferensi JSON dan penjelasan kandidat yang sudah diranking. FastAPI tetap membangun menu, harga, skor, serta hasil akhir dari katalog dan ranking code.

## 5. Produksi

- Set `ALLOW_DUMMY_CATALOG=false`.
- Express wajib mengirim `catalog` dari PostgreSQL pada setiap request.
- Simpan `LLM_API_KEY` sebagai secret environment variable di hosting FastAPI.
- Set `AI_SERVICE_TOKEN` dan kirim nilai yang sama dari Express melalui header `X-AI-Service-Token`.
- Jangan buka akses FastAPI langsung dari browser. Frontend hanya memanggil Express.
