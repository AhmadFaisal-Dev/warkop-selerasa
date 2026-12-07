# Warkop Selerasa — Panduan Visual & Design System (`design.md`)

Panduan visual resmi untuk implementasi frontend **Warkop Selerasa** (Mobile Pelanggan & Desktop POS Kasir) menggunakan **Tailwind CSS**. Seluruh token, tipografi, komponen, dan peta layar di bawah ini diekstrak langsung dari file Figma final:

- **Desktop Kasir (`03 - Prototype`):** `node-id=34-277` (7 layar & modal)
- **Mobile Pelanggan (`04 - Prototype Pelanggan`):** `node-id=45-919` (2 layar mobile)

---

## 1. Design Tokens (Siap Tailwind CSS)

### 1.1 Palet Warna Semantik

Semua warna non-status disatukan agar konfigurasi Tailwind tetap ringkas dan konsisten. Token border utama disatukan ke **`#E5DDD3`**.

| Kategori | Nama Token | HEX | Penggunaan Utama |
| :--- | :--- | :---: | :--- |
| **Brand / Primary** | `brand-primary` | `#4A3222` | Sidebar desktop, tombol CTA utama, chip aktif, harga menu |
| **Brand Hover** | `brand-hover` | `#362317` | Status `:hover` pada tombol primary |
| **Sidebar Active** | `sidebar-active` | `#634633` | Latar menu navigasi aktif di sidebar |
| **Sidebar Card** | `sidebar-card` | `#3B2619` | Kartu *Status Outlet & Shift Pagi* di bagian bawah sidebar |
| **Sidebar Divider** | `sidebar-divider` | `#5C4130` | Garis pemisah tipis di dalam kartu status sidebar |
| **Surface Base** | `surface-base` | `#FAF6F2` | Latar utama halaman (canvas) & latar kolom input |
| **Surface Card** | `surface-card` | `#FFFFFF` | Latar kartu menu, kartu login, modal, & chip non-aktif |
| **Surface Subtle** | `surface-subtle` | `#F2EBE3` | Kotak catatan barista, tag kategori/qty, badge draft, tombol Edit |
| **Surface Warm** | `surface-warm` | `#F0DECC` | Banner Hero AI & chip mood aktif pada layar Mobile Pelanggan |
| **Border Default** | `border-default` | `#E5DDD3` | **Token border tunggal utama** (`1px`) untuk kartu, input, modal, & divider |
| **Text Primary** | `text-primary` | `#1F1610` | Judul halaman, nama menu, label form, nilai input |
| **Text Secondary** | `text-secondary` | `#5E5046` | Subjudul, deskripsi menu, waktu, teks keterangan umum |
| **Text Muted** | `text-muted` | `#7A6C62` | Placeholder input, tombol teks `Reset`, keterangan sekunder |
| **Text On-Dark** | `text-on-dark` | `#FAF6F2` | Teks di atas tombol `#4A3222` & menu aktif sidebar |
| **Text On-Dark Muted** | `text-on-dark-muted` | `#E5DDD3` | Teks & ikon menu sidebar non-aktif serta tombol `Keluar` |
| **Status Success** | `status-success-bg` / `text` / `dot` | `#DCFCE7` / `#166534` / `#4ADE80` | Badge `● Buka Sekarang`, `✓ Selesai`, titik status outlet buka |
| **Status Warning** | `status-warning-bg` / `text` | `#FEF3C7` / `#92400E` | Badge `★ Favorit`, `Menunggu Barista`, pill `3 pesanan aktif` |
| **Status Danger** | `status-danger-bg` / `text` | `#FEE2E2` / `#DC2626` | Tombol ikon Hapus, lingkaran ikon hapus, tombol `Ya, Hapus Menu` |

#### Contoh Konfigurasi Tailwind (`tailwind.config.js` / `@theme`)

```js
// tailwind.config.js
export default {
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#4A3222",
          hover: "#362317",
          active: "#634633",
          darkCard: "#3B2619",
          darkDivider: "#5C4130",
        },
        surface: {
          base: "#FAF6F2",
          card: "#FFFFFF",
          subtle: "#F2EBE3",
          warm: "#F0DECC",
        },
        border: {
          DEFAULT: "#E5DDD3",
        },
        ink: {
          primary: "#1F1610",
          secondary: "#5E5046",
          muted: "#7A6C62",
          onDark: "#FAF6F2",
          onDarkMuted: "#E5DDD3",
        },
        status: {
          successBg: "#DCFCE7",
          successText: "#166534",
          successDot: "#4ADE80",
          warningBg: "#FEF3C7",
          warningText: "#92400E",
          dangerBg: "#FEE2E2",
          dangerText: "#DC2626",
        },
      },
      fontFamily: {
        sans: ['"Inter"', "system-ui", "sans-serif"],
        serif: ['"DM Serif Display"', "Georgia", "serif"],
      },
    },
  },
};
```

---

### 1.2 Tipografi (Wajib Google Fonts)

Aplikasi **WAJIB** memuat dua keluarga font berikut dari **Google Fonts**:
- **Inter** — bobot `400`, `500`, `600`, `700` (seluruh teks UI, navigasi, form, kartu, & harga).
- **DM Serif Display** — bobot `400` (khusus headline Hero Mobile `Nikmatnya Ngopi, Lebih Selerasa` dan pertanyaan pembuka `Lagi ingin apa hari ini?`).

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Inter:wght@400;500;600;700&display=swap"
  rel="stylesheet"
/>
```

| Peran Teks | Font | Ukuran & Line Height | Weight | Kelas Tailwind |
| :--- | :--- | :---: | :---: | :--- |
| Display Hero (Mobile) | DM Serif Display | `26px–27px / 30px` | 400 | `font-serif text-[27px] leading-[30px]` |
| Page Title (Desktop) | Inter | `28px–30px / 36px` | 700 | `text-[28px] leading-9 font-bold` |
| Auth / Modal Title | Inter | `20px–24px / 28px–32px` | 700 | `text-xl font-bold` / `text-2xl font-bold` |
| Section Heading | Inter | `18px / 24px` | 700 | `text-lg font-bold` |
| Card Title / Menu Name | Inter | `14px–16px / 20px–22px` | 600–700 | `text-sm font-semibold` (mobile) / `text-base font-bold` (desktop) |
| Body / Input / Button | Inter | `13px–14px / 18px–20px` | 400–600 | `text-sm` / `text-[13px]` |
| Caption / Chip / Badge | Inter | `11px–12px / 14px–16px` | 500–600 | `text-xs font-medium` / `text-[11px] font-semibold` |
| Brand Eyebrow | Inter | `10px / 13px` | 500 | `text-[10px] font-medium tracking-[0.15em] uppercase` |

> **Aturan Angka Harga & Antrean:** Wajib menerapkan `tabular-nums` pada seluruh nominal harga (`Rp18.000`, dll.), subtotal, jam (`14:35 WIB`), dan nomor antrean (`#0016`) agar sejajar vertikal.

---

### 1.3 Spacing & Border-Radius

- **Skala Spacing:** Gunakan kelipatan **`4px / 8px`** (`p-1`, `p-2`, `p-3`, `p-4`, `p-5`, `p-6`, `p-8`, `gap-2`, `gap-3`, `gap-4`, `gap-5`, `gap-6`, `gap-7`).
- **Skala Border-Radius:**
  - `rounded-[6px]` (`6px`): Badge kecil (`★ Favorit`, tag kategori, tag qty `1x`).
  - `rounded-lg` (`8px`): Tombol ikon `Edit` / `Hapus`, tombol `+ Tambah`, thumbnail `44×44`.
  - `rounded-[10px]` (`10px`): Tombol aksi standar (`h-10`), input form modal/kasir, kotak catatan, tombol tutup `✕`.
  - `rounded-xl` (`12px`): Kartu menu mobile, input login & pencarian, baris riwayat selesai, kartu status sidebar.
  - `rounded-2xl` (`16px`): Kartu desktop (antrean barista, katalog kasir, kolom POS), banner hero mobile.
  - `rounded-[20px]` (`20px`): Semua modal (`03B`, `05B`, `05C`) dan kartu utama `00-Login-Kasir`.
  - `rounded-full` (`9999px`): Chip kategori, badge status (`● Buka Sekarang`, `Menunggu Barista`, `✓ Selesai`), badge `Kasir`, badge angka antrean.

---

### 1.4 Aturan Flat Elevation (0 Drop Shadow)

Desain Warkop Selerasa menganut sistem **Flat Elevation murni (`0` drop shadow)**:
- **DILARANG** memakai kelas `shadow-*` (`shadow-sm`, `shadow`, `shadow-md`, `shadow-lg`, dst.) pada kartu, tombol, input, maupun modal.
- Hierarki permukaan **hanya** dibentuk oleh kontras warna permukaan (`bg-[#FFFFFF]` di atas `bg-[#FAF6F2]`) dipadukan dengan garis tipis **`border border-[#E5DDD3]`** (`1px solid`).
- Pengecualian pemisah fokus untuk modal hanya melalui lapisan backdrop gelap transparan **`bg-black/30`** di belakang modal.

---

## 2. Spesifikasi Komponen Berulang

### 2.1 `Sidebar` (Desktop Kasir)
- **Dimensi:** Lebar tetap `w-[240px] shrink-0 min-h-screen` (`220px–240px`), latar `bg-[#4A3222]`, padding `pt-7 pb-6 px-5`, `flex flex-col gap-5`.
- **Struktur Vertikal:**
  1. **Brand Lockup:** Ikon cangkir (`28×28`, stroke `#FAF6F2`) + `WARKOP` (`#E5DDD3`) & `SELERASA` (`#FAF6F2`).
  2. **Menu Navigasi (`gap-2`):** Item `h-11 px-3 rounded-[10px] flex items-center gap-3`:
     - *Aktif:* `bg-[#634633] text-[#FAF6F2] font-semibold`
     - *Non-aktif:* `bg-transparent text-[#E5DDD3] hover:bg-[#634633]/50 font-medium`
     - *Badge Antrean (`3`):* Pill `px-2 py-0.5 rounded-full text-[11px] font-bold` (`bg-[#FEF3C7] text-[#92400E]` saat aktif, `bg-[#634633] text-[#FAF6F2]` saat non-aktif).
  3. **Spacer (`flex-1`)** mendorong bagian bawah ke dasar layar.
  4. **Kartu Status Outlet (`bg-[#3B2619] rounded-xl p-4`):** Dot `#4ADE80` + `Status Outlet: Buka`, divider `border-[#5C4130]`, info `Shift Pagi`.
  5. **Tombol `Keluar`:** `h-10 px-3 rounded-[10px] text-[#E5DDD3] hover:bg-[#634633]/50 flex items-center gap-3`.

### 2.2 `MenuCard`
- **Varian A — Mobile Pelanggan (`01-Katalog-Pelanggan - v2`):**
  - Container: `bg-white border border-[#E5DDD3] rounded-xl overflow-hidden flex flex-col`.
  - Foto *full-bleed*: `w-full h-[112px] object-cover` (tanpa ruang krem kiri-kanan), opsional badge `★ Favorit` di pojok kiri atas (`absolute top-2 left-2`).
  - Konten: `px-3 pt-2 pb-3 flex flex-col gap-1` — nama menu (`text-sm font-semibold text-[#4A3222]`), deskripsi 2 baris (`text-[11px] text-[#5E5046] line-clamp-2`), harga (`text-[13px] font-bold text-[#4A3222] tabular-nums`).
  - **Read-Only:** Tidak boleh ada tombol keranjang atau stepper `+/-`.
- **Varian B — Desktop Katalog Kasir (`05-Katalog-Kasir`):**
  - Container: `bg-white border border-[#E5DDD3] rounded-2xl overflow-hidden flex flex-col`.
  - Foto *full-bleed*: `w-full h-[192px] object-cover`.
  - Konten (`p-4 flex flex-col gap-2`): tag kategori (`bg-[#F2EBE3] text-[#5E5046] text-[11px] font-semibold px-2 py-0.5 rounded-[6px] w-fit`), nama menu (`text-base font-bold text-[#1F1610]`), deskripsi (`text-[13px] text-[#5E5046]`), dan baris footer `flex items-center justify-between pt-1`: harga tebal (`text-base font-bold text-[#4A3222] tabular-nums`) di kiri + tombol ikon Edit & Hapus (`gap-2`) di kanan.

### 2.3 `Button`
| Varian | Tinggi | Radius | Kelas Tailwind |
| :--- | :---: | :---: | :--- |
| **Primary CTA** | `40px–46px` | `10px–12px` | `bg-[#4A3222] hover:bg-[#362317] text-[#FAF6F2] font-semibold px-5 transition-colors` |
| **Secondary / Outline** | `34px–40px` | `8px–10px` | `bg-white border border-[#E5DDD3] text-[#5E5046] hover:bg-[#FAF6F2] font-semibold px-4` |
| **Outline Brand (`+ Tambah`)** | `34px` | `8px` | `bg-white border border-[#4A3222] text-[#4A3222] hover:bg-[#FAF6F2] text-xs font-semibold px-3` |
| **Danger (`Ya, Hapus Menu`)** | `40px` | `10px` | `bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold px-5` |
| **Icon Edit** | `32×32px` | `8px` | `w-8 h-8 rounded-lg bg-[#F2EBE3] text-[#4A3222] flex items-center justify-center` |
| **Icon Delete** | `32×32px` | `8px` | `w-8 h-8 rounded-lg bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center` |
| **Icon Close (`✕`)** | `36×36px` | `10px` | `w-9 h-9 rounded-[10px] bg-[#FAF6F2] border border-[#E5DDD3] text-[#5E5046] flex items-center justify-center` |

### 2.4 `Input`
- **Text / Email / Password:** `h-10` (`40px`, form kasir/modal) atau `h-11` (`44px`, login), `rounded-[10px]` / `rounded-xl`, `bg-[#FAF6F2] border border-[#E5DDD3] px-3.5 text-sm text-[#1F1610] placeholder:text-[#7A6C62] focus:outline-none focus:border-[#4A3222]`.
- **Search Input:** `h-[42px] rounded-xl bg-white` (atau `bg-[#FAF6F2]` di dalam modal) `border border-[#E5DDD3] pl-10 pr-3.5 text-[13px]`.
- **Textarea (`Deskripsi Singkat` / `Catatan`):** `min-h-[64px]`–`min-h-[120px] rounded-[10px] bg-[#FAF6F2] border border-[#E5DDD3] p-3 text-[13px]`.

### 2.5 `StatusBadge`
| Label | Latar | Teks | Bentuk |
| :--- | :---: | :---: | :--- |
| `● Buka Sekarang` / `✓ Selesai` | `bg-[#DCFCE7]` | `text-[#166534]` | `px-2.5 py-1 rounded-full text-[11px] font-semibold` |
| `★ Favorit` | `bg-[#FEF3C7]` | `text-[#92400E]` | `px-2 py-1 rounded-[6px] text-[11px] font-semibold` |
| `Menunggu Barista` / `3 pesanan aktif` | `bg-[#FEF3C7]` | `text-[#92400E]` | `px-2.5 py-1 rounded-full text-[11px] font-semibold` |
| `Draft Pesanan` / `✓ Sudah ditambahkan (1)` | `bg-[#F2EBE3]` | `text-[#5E5046]` / `text-[#4A3222]` | `px-2.5 py-1 rounded-lg text-xs font-semibold` |

### 2.6 `Modal` (`03B`, `05B`, `05C`)
- **Overlay Backdrop:** `fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4` (klik di luar modal menutup overlay).
- **Container Modal:** `bg-white border border-[#E5DDD3] rounded-[20px] overflow-hidden` (tanpa `shadow-*`).
  - `03B-Modal-Tambah-Menu`: `w-full max-w-[540px]`
  - `05B-Modal-Produk-Menu-Baru`: `w-full max-w-[500px]`
  - `05C-Modal-Hapus-Menu`: `w-full max-w-[420px] p-6 text-center`
- **Struktur:** Header (`p-5`, judul + subjudul + tombol `✕`) → Body (`px-5 pb-4`) → Divider (`border-t border-[#E5DDD3]`) → Footer (`px-5 py-4`).

---

## 3. Peta Layar & Alur Navigasi

### 3.1 Mobile Pelanggan (`max-w-[430px] mx-auto bg-[#FAF6F2]`)
1. **`01-Katalog-Pelanggan - v2` → `/` (`430 × 1032` — Entry Point Pelanggan)**
   - Header (`WARKOP SELERASA` + badge `● Buka Sekarang`) → Hero Banner AI (`#F0DECC` + foto es kopi + CTA `✨ Asisten Rekomendasi AI`) → Baris 5 chip kategori (`h-10`, `gap-2`, `px-4`: `Semua`, `Kopi`, `Non-Kopi`, `Snack`, `Makanan`) → Grid 2 kolom 6 kartu menu (*full-bleed*, badge `★ Favorit` pada *Es Kopi Susu* & *Pisang Goreng*).
   - *Navigasi:* Klik `✨ Asisten Rekomendasi AI` → `02-Rekomendasi-AI - v2` (`/rekomendasi`).
2. **`02-Rekomendasi-AI - v2` → `/rekomendasi` (`430 × 932`)**
   - Header tombol kembali `←` + judul `Rekomendasi Menu AI` → Pertanyaan pembuka (`DM Serif Display 26px`) → Kotak input preferensi dengan header `Selera atau suasana hati` & teks `Reset` di kanan → 4 chip mood (chip aktif `#F0DECC` dengan border `1.5px #4A3222`; chip non-aktif `#FFFFFF`) → CTA `✨ Cari Rekomendasi` → Daftar kartu hasil rekomendasi lengkap dengan kotak `ALASAN AI`.
   - *Navigasi:* Klik `←` → `01-Katalog-Pelanggan - v2` (`/`).

### 3.2 Desktop Kasir (`1440 × 1024`, Sidebar `240px` + Konten `flex-1 bg-[#FAF6F2] p-8`)
3. **`00-Login-Kasir` → `/login` (`1440 × 1024`)**
   - *Centered card layout* di atas `#FAF6F2`, tautan `← Kembali ke Katalog Pelanggan` di pojok kiri atas (`top-8 left-8`), kartu login `440px` berisi brand, form `Username atau Email` + `Kata Sandi` (toggle mata), tombol `Masuk ke POS →`, dan kotak catatan keamanan `#F2EBE3`.
   - *Navigasi:* `Masuk ke POS →` → `03-Halaman-Kasir` (`/kasir`).
4. **`03-Halaman-Kasir` → `/kasir` (`1440 × 1024` — Nav Aktif: `Pesanan`)**
   - Top bar (`Pesanan Baru` + tanggal/jam + badge `Kasir`) + Grid 3 kolom:
     - *Kolom Kiri:* Daftar item pesanan dengan tombol `+ Tambah Menu`, kontrol jumlah `- 1 +`, dan total otomatis.
     - *Kolom Tengah:* Input `Nama Pelanggan / Meja` (`Meja 5`), pilihan `Metode Pembayaran` (`Cash` / `QRIS`), `Catatan (Opsional)`, dan tombol `Simpan Pesanan →`.
     - *Kolom Kanan:* `Ringkasan Pesanan` (status, nomor pesanan, rincian item, total, dan kotak konfirmasi).
   - *Navigasi:* `+ Tambah Menu` → Overlay `03B`; `Simpan Pesanan →` → `04-Antrean-Barista` (`/antrean`).
5. **`03B-Modal-Tambah-Menu` (`540 × 640`, Overlay di `/kasir`)**
   - Pencarian menu + 5 chip kategori + daftar baris menu dengan thumbnail `44×44` (`✓ Sudah ditambahkan (1)` / `+ Tambah`) + footer `3 menu dipilih dalam pesanan` & tombol `Selesai Pilih`.
6. **`04-Antrean-Barista` → `/antrean` (`1440 × 1024` — Nav Aktif: `Antrean Barista 3`)**
   - Top bar (`Antrean Barista` + `14:35 WIB` + `Kasir`) → Section `Menunggu Barista` (`3 pesanan aktif`) dengan Grid 3 kartu sejajar (header `#ID • Pelanggan`, jam, badge, daftar item, kotak catatan `#F2EBE3`, footer metode+total & tombol `✓ Tandai Selesai`) → Section `Riwayat Selesai Hari Ini` berisi baris horizontal ringkas dengan badge `✓ Selesai`.
7. **`05-Katalog-Kasir` → `/kelola-menu` (`1440 × 1024` — Nav Aktif: `Katalog Menu`)**
   - Top bar (`Katalog Menu Kedai` + tanggal/jam + `Kasir` + tombol **`+ Menu Baru`**) → Baris pencarian sejajar 5 chip kategori → Grid 3×2 kartu menu dengan baris bawah harga + ikon `Edit` & `Hapus`.
   - *Navigasi:* `+ Menu Baru` & ikon `Edit` → Overlay `05B`; ikon `Hapus` → Overlay `05C`.
8. **`05B-Modal-Produk-Menu-Baru` (`500 × 620`, Overlay)**
   - Form tambah/edit menu (`Nama Menu`, 4 pill `Kategori`, `Harga Jual (Rp)`, `Deskripsi Singkat`, `URL Foto Menu`) + footer `Batal` & `Simpan Menu`.
9. **`05C-Modal-Hapus-Menu` (`420 × 240`, Overlay)**
   - Dialog konfirmasi hapus dengan ikon sampah `#DC2626` di lingkaran `#FEE2E2`, pesan keamanan riwayat transaksi, serta tombol sejajar `Batal` & `Ya, Hapus Menu`.

---

## 4. Aturan Tampilan & Kondisi Khusus (States & Guardrails)

### 4.1 Loading State
- **AI Rekomendasi (`02-Rekomendasi-AI - v2`):**
  - Saat tombol `✨ Cari Rekomendasi` ditekan, ubah status tombol menjadi *disabled* (`opacity-75 cursor-wait`) dengan teks `"Sedang meracik rekomendasi..."`.
  - Tampilkan 2 *skeleton card* di area hasil menggunakan permukaan `bg-white border border-[#E5DDD3] rounded-xl p-4` dengan blok *shimmer* `bg-[#F2EBE3] animate-pulse` (tanpa spinner biru/abu-abu default browser).
- **Memuat Daftar Menu / Antrean:** Gunakan *skeleton card* `bg-[#F2EBE3] animate-pulse` sesuai bentuk grid (2 kolom mobile / 3 kolom desktop).

### 4.2 Empty State
- **Pencarian / Filter Kategori Kosong (`01-Katalog-Pelanggan`, `05-Katalog-Kasir`, `03B`):**
  - Kotak terpusat `bg-white border border-[#E5DDD3] rounded-2xl p-8 text-center` dengan ikon cangkir lembut `#5E5046`, judul *"Menu tidak ditemukan"*, teks penjelas, dan tombol **`Tampilkan Semua Menu`** (`bg-[#4A3222] text-[#FAF6F2] h-10 px-5 rounded-[10px]`) untuk mereset pencarian dan kategori.
- **Antrean Barista Kosong (`04-Antrean-Barista`):**
  - Tampilkan kartu kosong ramah bertuliskan *"Belum ada pesanan yang menunggu barista saat ini."* dengan badge `0 pesanan aktif` (`bg-[#F2EBE3] text-[#5E5046]`).

### 4.3 Error State & Fallback Rekomendasi AI
- **Validasi Form (`00-Login-Kasir`, `05B-Modal-Produk-Menu-Baru`, `03-Halaman-Kasir`):**
  - Border input berubah ke `border-[#DC2626]` dengan pesan galat ringkas `text-xs text-[#DC2626] mt-1`.
- **Gagal Koneksi / Server:**
  - Banner peringatan lembut `bg-[#FEE2E2] border border-[#DC2626]/30 text-[#DC2626] rounded-xl px-4 py-3 text-[13px]` disertai tombol aksi ulang (`Coba Lagi`).
- **Fallback Rekomendasi AI (`02-Rekomendasi-AI - v2`):**
  - Jika API AI gagal atau *timeout*, tampilkan banner lembut `bg-[#F2EBE3] border border-[#E5DDD3] text-[#4A3222] rounded-xl px-4 py-3 text-[13px]` berisi pesan ramah (mis. *"Asisten AI sedang sibuk—berikut menu favorit pelanggan yang bisa langsung kamu pilih."*), lalu otomatis tampilkan daftar menu favorit agar pengguna tidak buntu.

### 4.4 Responsivitas, Interaksi, Aset, & Format Rupiah
- **Responsivitas & Interaksi:**
  - **Layar Kasir Desktop (`/kasir`, `/antrean`, `/kelola-menu`):** Wajib muat rapi **tanpa horizontal scroll** mulai lebar `1280px` ke atas (lebar sidebar minimal `220px`).
  - **Layar Pelanggan (`/`, `/rekomendasi`):** Saat dibuka di layar desktop, kanvas mobile tetap terpusat `max-w-[430px] mx-auto min-h-screen bg-[#FAF6F2]` di atas latar luar `bg-[#F2EBE3]`.
  - **Tombol Nonaktif (`:disabled`):** Wajib memakai `opacity-50 cursor-not-allowed`.
  - **Aksesibilitas Modal:** Seluruh modal (`03B`, `05B`, `05C`) dapat ditutup melalui tombol `Esc` selain tombol `✕` dan klik di luar backdrop.
- **Aset, Ikon, & Format Rupiah:**
  - **Foto Menu Awal:** Wajib dimuat dari `client/public/images/`.
  - **Fallback Gambar (`onError`):** Jika `URL Foto Menu` gagal dimuat, tampilkan kotak placeholder lembut `bg-[#F2EBE3]` (dengan ikon cangkir tipis) agar kartu tidak pecah.
  - **Ikon:** Gunakan *inline SVG* dengan ketebalan garis (`strokeWidth`) konsisten `1.5px–2px`.
  - **Format Rupiah Baku:** Tulis sebagai **`Rp18.000`** (tanpa spasi setelah `Rp` dan tanpa `,00`) dengan kelas `tabular-nums`.

### 4.5 Aturan Ketat Implementasi (Strict Guardrails)
1. **Dilarang Keluar dari Token Warna:** Jangan menggunakan warna default Tailwind di luar palet (`blue-*`, `indigo-*`, `gray-*`, `slate-*`). Selalu pakai token Warkop Selerasa (`#4A3222`, `#FAF6F2`, `#FFFFFF`, `#F2EBE3`, `#1F1610`, `#5E5046`, `#E5DDD3`, dan 3 warna status).
2. **Wajib Flat Elevation (`0` Drop Shadow):** Jangan tambahkan kelas `shadow-*` pada komponen apa pun.
3. **Batas MVP Pelanggan (Public Read-Only):** Layar `01-Katalog-Pelanggan` dan `02-Rekomendasi-AI` **dilarang** menampilkan keranjang belanja, tombol `+/-`, checkout, atau login pelanggan.
4. **Konsistensi Font & Angka:** Pastikan `Inter` & `DM Serif Display` termuat dari Google Fonts, dan seluruh angka harga/waktu memakai `tabular-nums`.
5. **Dilarang Menginstal Library UI Tambahan:** Jangan menambahkan Bootstrap, MUI, Chakra UI, Ant Design, atau library komponen eksternal lain—seluruh UI dibangun murni dengan Tailwind CSS.
6. **Konfigurasi Token Otomatis Ikuti Versi Tailwind:** Saat setup proyek, cek versi Tailwind di `package.json` terlebih dahulu—gunakan `tailwind.config.js` (`theme.extend`) untuk **Tailwind v3** atau blok `@theme` di file CSS untuk **Tailwind v4**.

---

## 5. Semantic HTML & Aksesibilitas

1. **Landmark Semantik:** Gunakan tag semantik sesuai fungsinya: `<header>` untuk kepala halaman/bagian, `<nav>` untuk navigasi dan baris chip filter, `<main>` untuk konten utama (**hanya 1 per halaman**), `<section>` untuk pengelompokan blok konten, `<article>` untuk kartu menu/pesanan, dan `<aside>` untuk panel keranjang/ringkasan kasir maupun sidebar desktop.
2. **Tombol Aksi Wajib `<button>`:** Gunakan `<button type="button">` atau `<button type="submit">` untuk seluruh elemen aksi klik (tombol CTA, chip kategori, ikon aksi, tutup modal). Dilarang menggunakan `<div>` atau `<span>` dengan `onClick`.
3. **Navigasi Rute dengan `<Link>` / `<a>`:** Gunakan `<Link>` (React Router) atau `<a>` untuk perpindahan halaman/URL, bukan `<button>` kecuali navigasi terjadi setelah proses aksi/form.
4. **Hindari Tumpukan `<div>` Berlebihan:** Jangan menumpuk `<div>` yang tidak perlu jika tersedia tag semantik yang lebih tepat atau kelas layout (`flex`, `grid`) dapat diterapkan langsung pada kontainer semantiknya.
5. **Label Form & Tombol Ikon:** Hubungkan setiap `<input>` dan `<textarea>` dengan `<label htmlFor="...">`, serta berikan `aria-label` yang deskriptif pada seluruh tombol khusus ikon (`Edit`, `Hapus`, `✕`, `←`).
6. **Atribut `alt` & Hierarki Heading:** Berikan teks `alt` yang bermakna (nama menu) pada setiap `<img>`, tambahkan `aria-hidden="true"` pada SVG dekoratif, dan jaga urutan heading (`<h1>` → `<h2>` → `<h3>`) tetap runtut.
