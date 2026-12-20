# Automated tests — Fase 3

Jalankan dari root `ai-service`:

```bash
pytest -q
```

Cakupan: health check, request valid dengan snapshot dummy dan katalog live, input kosong/tidak valid, tidak ada kandidat, penolakan menu/harga halusinasi, atribut katalog yang belum tersedia, serta fallback timeout/kuota LLM.
