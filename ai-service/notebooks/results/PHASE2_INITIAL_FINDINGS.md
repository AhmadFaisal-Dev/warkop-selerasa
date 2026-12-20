# Hasil Awal Fase 2 — Dataset `phase1-v1`

Tanggal eksperimen: 20 Desember 2026  
Seed generator: 42  
Katalog: `DUMMY_SEMENTARA`; atribut tambahan: `ASSUMED_FOR_TESTING`; preferensi/transaksi: `SYNTHETIC`.

## 1. Ringkasan data

| Pemeriksaan | Hasil |
|---|---:|
| Jumlah menu pada katalog | 9 |
| Menu aktif dan tersedia | 7 |
| Preferensi sintetis | 600 |
| Order sintetis | 900 |
| Baris item transaksi sintetis | 1.287 |
| Harga terendah–tertinggi | Rp12.000–Rp24.000 |
| Median harga | Rp18.000 |

Distribusi kategori katalog: Kopi 3 menu, Non-Kopi 2 menu, Snack 2 menu, Makanan 2 menu. Dataset harga aktual sementara belum memiliki menu di atas Rp25.000 walaupun skenario budget `GT_25000` ada pada generator.

## 2. Perbandingan ranking pada holdout

Metode split: `GroupShuffleSplit`, 25% persona holdout, `random_state=42`. Kedua konfigurasi menggunakan 150 query test yang sama dan `K=3`.

| Metrik | Model 1: Content | Model 2: Hybrid |
|---|---:|---:|
| Precision@3 | 0.4267 | 0.4267 |
| Recall@3 | 1.0000 | 1.0000 |
| Hit Rate@3 | 1.0000 | 1.0000 |
| Rata-rata kandidat setelah hard filter | 1.42 | 1.42 |
| Rata-rata jumlah rekomendasi | 1.3533 | 1.3533 |

Model 1 menggunakan `0.65 × TF-IDF cosine + 0.35 × Jaccard flavor overlap`. Model 2 menggunakan `0.80 × content score + 0.20 × normalized log(1 + jumlah order unik sintetis)`.

**Temuan utama:** pada 150 query test, 106 query memiliki satu kandidat, 35 query memiliki dua kandidat, enam query memiliki tiga kandidat, satu query memiliki lima kandidat, dan dua query memiliki tujuh kandidat. Jadi 141 dari 150 query (94%) memiliki maksimal dua kandidat setelah hard constraints. Kedua model hanya menghasilkan daftar rekomendasi yang berbeda pada 3 dari 150 query. Hal ini menjelaskan mengapa metrik agregat keduanya sama: ruang ranking sangat sempit akibat katalog yang hanya memiliki tujuh menu aktif dan tersedia serta filter kategori/suhu/kemanisan/harga.

Precision@3 memakai denominator tetap 3. Ketika sistem hanya memiliki satu atau dua kandidat yang valid, posisi yang tidak terisi dihitung tidak relevan. Angka tersebut harus dibaca bersama jumlah kandidat dan jumlah rekomendasi, bukan berdiri sendiri.

Recall@3 dan Hit Rate@3 yang mencapai 1.0 tidak membuktikan performa di pelanggan nyata. Label relevansi dibuat oleh aturan simulator yang sama-sama mengikuti atribut dan hard constraints. Nilai ini mengukur konsistensi terhadap simulator.

## 3. Stability test

Rata-rata Jaccard@3 pada 100 preferensi uji:

| Skenario perubahan input | Model 1 | Model 2 |
|---|---:|---:|
| Budget + Rp1.000 | 0.9850 | 0.9850 |
| Budget - Rp1.000 | 0.8483 | 0.8483 |
| Hapus suhu | 0.9517 | 0.9517 |
| Hapus kemanisan | 0.8967 | 0.8925 |
| Hapus kategori | 0.7733 | 0.7733 |
| Input filter opsional tidak lengkap | 0.5167 | 0.5083 |

Uji tambahan: budget Rp5.000 untuk kategori Makanan menghasilkan daftar kosong pada kedua model. Input tanpa filter opsional tetapi dengan budget tetap ditangani tanpa crash; seluruh hasil masih harus aktif, tersedia, dan di bawah budget.

Jaccard yang lebih rendah ketika filter dihapus tidak otomatis berarti bug. Penghapusan filter memperluas kumpulan kandidat sehingga beberapa hasil dapat berubah secara wajar.

## 4. Rekomendasi sementara

Untuk MVP saat ini, **Model 1 (Weighted Content-Based) menjadi pilihan sementara** karena metrik agregat sama dengan hybrid dan lebih sederhana, tanpa keuntungan terukur dari behavioral prior pada data yang ada. Model 2 tetap disimpan sebagai pembanding eksperimen.

Jangan mengklaim hasil ini sebagai bukti rekomendasi terbaik bagi pelanggan Warkop Selerasa. Sebelum finalisasi:

1. Ganti katalog dummy dengan data menu yang dikonfirmasi UMKM.
2. Konfirmasi atribut suhu, kemanisan, dan rasa bersama UMKM.
3. Perbarui generator/label simulator dan jalankan ulang seluruh notebook.
4. Bila kelak tersedia data interaksi yang sah dan anonim, evaluasi ulang behavioral filtering. Tidak perlu membuat akun pelanggan untuk MVP sekarang.
5. Bandingkan lagi pada katalog yang lebih lengkap dan skenario uji yang sama.

## 5. File output

- `model_comparison_metrics.csv`
- `per_query_metrics.csv`
- `per_query_predictions.csv`
- `model_by_category.csv`
- `stability_per_query.csv`
- `stability_summary.csv`
