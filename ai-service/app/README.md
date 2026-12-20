# app/ — FastAPI model serving

Implementasi Fase 3 tersedia di `main.py`, `schemas.py`, `recommender.py`, `llm_client.py`, `validator.py`, dan `config.py`.

Jalankan dari root `ai-service`:

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Dokumentasi interaktif: `http://127.0.0.1:8000/docs`.
