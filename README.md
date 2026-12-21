# Warkop Selerasa — Full-Stack Web App & AI Menu Recommendation

**Warkop Selerasa** adalah aplikasi web operasional kedai kopi untuk proyek Capstone Asah 2026 yang menggabungkan katalog menu publik, asisten rekomendasi menu berbasis AI (**`content_weighted_v1` + Google Gemini API**), serta sistem **Kasir POS & Antrean Barista** untuk staf.

**Live Demo:** [https://warkop-selerasa.vercel.app](https://warkop-selerasa.vercel.app)

## Tim Pengembang (A26-CS074 — Antek Antek Asah)
* **Kesyfi Anand** (`ae198b6y0876`) — Next-Gen AI Engineer (Leader)
* **Wafira Marsha Fatiha** (`fs198b6x1761`) — AI Full-Stack Developer
* **Ahmad Faisal** (`fs375b6y0088`) — AI Full-Stack Developer
* **Intan Ramadhani** (`ds297b6x0804`) — Data Science Specialist
* **Tanti Eka Lestari** (`ds297b6x1983`) — Data Science Specialist
* **Abdullah Tsaqif Cakrawibowo** (`ae198b6y0009`) — Next-Gen AI Engineer

---

## 1. Deskripsi Singkat Proyek
Aplikasi ini dirancang untuk meningkatkan pengalaman pelanggan dan efisiensi operasional warkop melalui tiga fitur utama:
* **Katalog Menu & Rekomendasi AI (`/`, `/rekomendasi`):** Pelanggan dapat menjelajahi daftar menu secara *mobile-first* dan meminta rekomendasi menu berdasarkan suasana hati (*mood*), kategori, atau batas harga melalui asisten AI (`content_weighted_v1+gemini-3.5-flash-lite`) dengan mekanisme *fallback* deterministik otomatis.
* **Autentikasi Staf (`/login`):** Akses terlindungi menuju dashboard operasional kedai.
* **Kasir POS, Antrean Barista & Kelola Menu (`/kasir`, `/kelola-menu`):** Sistem transaksi kasir, pemantauan antrean pesanan barista secara terstruktur, serta manajemen ketersediaan dan detail menu.

### Tech Stack
* **Frontend:** React, Vite, React Router, Tailwind CSS v4
* **Backend API:** Node.js, Express.js, PostgreSQL, Joi
* **AI Service:** Python, FastAPI, `httpx` (Keep-Alive), Google Gemini API (`gemini-3.5-flash-lite`)
* **Deployment:** Vercel

---

## 2. Tautan Model ML / AI & Dokumentasi Evaluasi
Model rekomendasi aktif adalah **`content_weighted_v1`** (*weighted content-based ranking*) yang dihitung langsung saat *runtime*:

```text
Content Score = 0.65 × TF-IDF Cosine + 0.35 × Jaccard Flavor
