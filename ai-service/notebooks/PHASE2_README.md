# Fase 2 — Data Science & Recommendation Experiments

## Tujuan
Melaksanakan EDA, membandingkan dua ranking configuration dengan Precision@3 pada test set yang sama, dan menguji stabilitas rekomendasi.

## File notebook

1. `01_menu_eda.ipynb` — pemeriksaan sumber/provenance, distribusi kategori/harga/atribut, kualitas data, dan ringkasan interaksi.
2. `02_model_comparison.ipynb` — holdout berdasarkan persona sintetis, Model 1 weighted content-based, Model 2 hybrid content + global behavioral popularity, dan Precision@3/Recall@3/Hit Rate@3.
3. `03_stability_test.ipynb` — budget +/- Rp1.000, atribut opsional dihilangkan, input tidak lengkap, dan no-match.
4. `recommender_experiment_utils.py` — fungsi bantu yang dipakai notebook.

## A. Menjalankan di VS Code / Jupyter lokal

Buka terminal pada root `ai-service` lalu jalankan:

```bash
# Aktifkan virtual environment terlebih dahulu
pip install -r requirements.txt
jupyter notebook
```

Buka folder `notebooks/`, lalu jalankan notebook berurutan 01, 02, 03 dari atas ke bawah.

Jika Jupyter belum tersedia:

```bash
pip install notebook
```

## B. Menjalankan di Google Colab

1. ZIP seluruh folder `ai-service` (termasuk `data/`, `notebooks/`, dan CSV hasil generator).
2. Upload ZIP ke Google Drive atau langsung ke sesi Colab.
3. Ekstrak ZIP ke `/content/`.
4. Jalankan di cell pertama:

```python
!pip install -r /content/ai-service/requirements.txt
%cd /content/ai-service
```

5. Upload notebook dari `notebooks/` ke Colab atau buka notebook dari Drive.
6. Jalankan tiap notebook dari cell pertama. Pastikan working directory tetap `/content/ai-service`.

## Model yang dibandingkan

### Model 1 — Weighted Content-Based

Hard constraints: menu harus aktif, tersedia, harga tidak melebihi budget, dan kategori/suhu/kemanisan harus cocok saat diminta.

Content score:

`0.65 × TF-IDF cosine similarity + 0.35 × Jaccard flavor overlap`

### Model 2 — Hybrid Content + Behavioral Popularity

Menggunakan content score yang sama lalu menggabungkan prior perilaku global dari jumlah order unik sintetis per menu:

`0.80 × content score + 0.20 × normalized log(1 + order frequency)`

Model 2 **bukan personalized collaborative filtering**. Data transaksi sintetis tidak dibentuk berdasarkan persona yang sama dengan data preferensi. Karena MVP tidak memakai akun pelanggan, prior popularitas global dipakai sebagai pembanding perilaku yang sederhana dan eksplisit.

## Evaluasi

- Test split: 25% `synthetic_persona_id` (GroupShuffleSplit, random_state=42).
- Model 1 dan 2 menggunakan query test yang identik.
- `K=3` untuk Precision@3, Recall@3, dan Hit Rate@3.
- Precision@3 memakai denominator tetap 3, termasuk saat kandidat valid kurang dari tiga.
- Label relevansi berasal dari `SIMULATED_PREFERENCE_RULES`, sehingga metrik hanya mengukur kesesuaian ranking terhadap simulator, bukan kepuasan pelanggan nyata.

## Output

Notebook 02 dan 03 membuat folder `notebooks/results/` berisi:

- `model_comparison_metrics.csv`
- `per_query_metrics.csv`
- `per_query_predictions.csv`
- `model_by_category.csv`
- `stability_per_query.csv`
- `stability_summary.csv`

## Batasan dan hal yang perlu ditulis di laporan

1. Katalog berasal dari mock/seeder web dan berlabel `DUMMY_SEMENTARA`, belum dikonfirmasi UMKM.
2. Profil suhu, kemanisan, dan rasa adalah asumsi `ASSUMED_FOR_TESTING`.
3. Preferensi dan transaksi adalah `SYNTHETIC` dan ground truth adalah aturan simulator.
4. Menu yang tidak aktif atau tidak tersedia harus dikeluarkan oleh hard filter.
5. Katalog sekarang hanya berisi sembilan menu; hasil eksperimen belum dapat digeneralisasi ke katalog yang lebih besar.
6. Popularitas global sintetis bukan collaborative filtering personal. Tidak ada riwayat interaksi yang terhubung konsisten dengan persona preferensi.
7. Setelah menu asli diperoleh, ganti katalog, validasi atribut bersama UMKM, generate ulang data sintetis, lalu ulangi semua notebook.

## Keputusan model

Jangan memilih model hanya karena satu angka lebih tinggi. Pertimbangkan Precision@3, Recall@3, Hit Rate@3, stabilitas, kesederhanaan, dan keterbatasan data. Catat bobot dan seed setiap eksperimen agar hasil bisa direproduksi.

## Hasil awal yang sudah diuji

Lihat [`results/PHASE2_INITIAL_FINDINGS.md`](results/PHASE2_INITIAL_FINDINGS.md) untuk ringkasan metrik dari katalog sementara `phase1-v1`. Hasil awal menunjukkan kedua model sama pada metrik agregat karena 94% query test hanya memiliki satu atau dua kandidat setelah hard constraints. Dengan data ini, weighted content-based menjadi pilihan sementara yang lebih sederhana; hasilnya tidak boleh digeneralisasi ke pelanggan nyata.
