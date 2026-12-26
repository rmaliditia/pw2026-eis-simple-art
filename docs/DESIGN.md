# Design System & Panduan UI/UX — Ei's Simple Art

Dokumen ini merupakan kontrak standar desain antarmuka dan pengalaman pengguna (_single source of truth_) untuk aplikasi web full-stack **Ei's Simple Art** (Tim **Korban Titik Koma**). Seluruh aturan disusun berdasarkan **Kompilasi Referensi UX 9 Video**, standar **W3C WCAG 2.2**, serta selaras dengan `docs/PRD.md` dan `docs/DATABASE.md`.

- **Tech Stack:** Next.js 16 (App Router, JavaScript, direktori `src/`, `@/*`), Tailwind CSS, `shadcn/ui` (tema kustom, non-TypeScript), `lucide-react`, Prisma 7, Supabase, Better Auth.
- **Prioritas Platform:** Mobile-first (`360px–430px`) untuk Storefront & Transaksi; Desktop-first (`≥ 1024px`) dengan adaptasi kartu mobile untuk Dashboard Admin.
- **Bahasa Antarmuka:** Bahasa Indonesia yang hangat, lugas, dan ramah pengguna awam.

---

## 1. Ringkasan Produk & Prinsip Desain

**Ei's Simple Art** adalah platform e-commerce **usaha rumahan kerajinan rajut tangan (100% handmade)** di Dusun Cimuda No.12, Kec. Ciawigebang, Kab. Kuningan, Jawa Barat. Aplikasi melayani 3 lini usaha: (1) **Produk Rajut Jadi** (`isHandmade = true`, sebagian `bisaCustom = true`), (2) **Alat & Bahan Merajut** (`isHandmade = false`, `bisaCustom = false`), dan (3) **Jasa Jahit & Permak** (halaman informasi non-checkout dengan konsultasi WhatsApp).

### 7 Prinsip Desain Wajib

1. **Fungsionalitas & Kejujuran di Atas Estetika (_Function & Trust First_):** Tampilan cantik DILARANG mengorbankan kemudahan belanja. Seluruh data (stok, estimasi PO, klaim handmade) WAJIB akurat, terkini, dan tanpa tekanan manipulatif. _(Sumber: Video 1, Video 6)_
2. **Konten Nyata Memimpin Tata Letak (_Content-First_):** Komponen WAJIB dirancang memakai konten nyata UMKM Indonesia (nama produk panjang, satuan Rupiah, variasi warna, catatan custom, alamat daerah) — DILARANG mendesain berdasarkan _placeholder_ pendek. _(Sumber: Video 6)_
3. **Bantu Keputusan, Bukan Sekadar Menyembunyikan UI (_Decision-Driven Clarity_):** Uji setiap layar dengan pertanyaan _"Apa yang sedang coba diputuskan pembeli?"_. Pisahkan teks dari atas foto produk, beri perbandingan ukuran nyata, dan jangan menyembunyikan filter inti di balik banyak halaman. _(Sumber: Video 7, Video 1)_
4. **Cepat Menuju Nilai (_Fast Time-to-Tangible-Value_):** Pembeli WAJIB bisa menjelajah produk tanpa tembok login (_login wall_). Setiap langkah ekstra pada onboarding atau checkout dianggap beban (_tax_) kecuali menghasilkan personalisasi nyata atau syarat mutlak transaksi. _(Sumber: Video 4, Video 5)_
5. **Tunjukkan, Jangan Sekadar Beri Tahu (_Show, Don't Tell_):** Tutup _imagination gap_ produk rajut lewat foto tekstur close-up, foto skala/pemakaian, visual warna benang, dan pelacakan status pesanan visual yang jelas. _(Sumber: Video 1, Video 6, Video 7)_
6. **Aksesibel & Ramah Jempol (_Thumb-Friendly & WCAG 2.2 AA_):** Semua elemen sentuh di mobile WAJIB memenuhi target minimum `44×44 px`, seluruh teks normal lolos kontras `≥ 4,5:1`, dan komponen non-teks lolos `≥ 3:1`. _(Sumber: Video 2 — WCAG 2.2, Video 3)_
7. **Terverifikasi Secara Iteratif (_Validate Before Polish_):** Alur baru WAJIB melewati sketsa/wireframe _grayscale_, uji kegunaan, audit kode/QA desain, dan pemantauan pasca-rilis sebelum dianggap selesai. _(Sumber: Video 8, Video 9)_

---

## 2. Persona & Skenario Utama

### A. Persona Pembeli (Storefront — Mobile-Dominant)

| Persona                                       | Karakteristik & Literasi Digital                                           | Tujuan Utama                                                                | Keraguan Kunci yang Harus Dijawab UI                               |
| :-------------------------------------------- | :------------------------------------------------------------------------- | :-------------------------------------------------------------------------- | :----------------------------------------------------------------- |
| **Pelajar / Mahasiswa (16–22 th)**            | Pengguna HP aktif, sensitif harga (Rp5.000–Rp15.000), suka visual lucu     | Cari gantungan kunci/aksesoris cepat lewat pencarian & filter harga         | _"Harganya pas di kantong? Ongkirnya berapa?"_                     |
| **Pembeli Kado / Dewasa Muda (23–35 th)**     | Terbiasa belanja online, mencari barang unik/_custom_                      | Pesan boneka amigurumi atau dompet rajut dengan warna/detail khusus         | _"Ukuran aslinya seberapa? Rajutannya rapi? Lama PO berapa hari?"_ |
| **Ibu Rumah Tangga & Warga Lokal (30–50 th)** | Sebagian kurang akrab aplikasi rumit, lebih nyaman tombol jelas & WhatsApp | Beli tas/dompet tahan lama atau konsultasi jasa jahit/permak di Ciawigebang | _"Bisa tanya dulu lewat WA? Kalau rusak saat dikirim bagaimana?"_  |
| **Penghobi Rajut**                            | Mencari spesifikasi teknis bahan                                           | Beli benang t-shirt, hakpen, kain furing, peniti penanda                    | _"Ready stock? Jangan sampai tertukar dengan barang handmade."_    |

**Skenario Utama Pembeli:** Masuk ke `/` tanpa login → cari atau filter di `/katalog` (1 _bottom sheet_) → cek foto tekstur, ukuran, stok, pilih warna & catatan custom di `/produk/[slug]` (atau klik WA untuk tanya custom) → login cepat via Google/Email saat klik _Tambah ke Keranjang_ → cek `/keranjang` → isi alamat Provinsi/Kota & bayar Midtrans Snap di `/checkout` → pantau status visual & resi di `/pesanan`.

### B. Persona Pengelola / Pemilik UMKM (Dashboard Admin — HP & Desktop)

| Persona                                  | Karakteristik & Literasi Digital                                                                              | Tujuan Utama                                                                                                     | Hambatan yang Harus Dicegah UI                                                                                       |
| :--------------------------------------- | :------------------------------------------------------------------------------------------------------------ | :--------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------- |
| **Pemilik UMKM Ei's Simple Art (Admin)** | Perajin rumahan di Kuningan; sering membalas chat & memotret produk langsung dari HP, membuka rekap di laptop | Upload foto produk baru, atur stok, buat deskripsi cepat (AI Gemini), cek catatan custom pesanan, dan input resi | Istilah teknis membingungkan, form terlalu panjang sekaligus, tabel terpotong di layar HP, salah hapus data permanen |

**Skenario Utama Admin:** Login sebagai `ADMIN` → ikuti checklist penyiapan toko di `/dashboard` → tambah kategori & produk (unggah foto dari HP + klik _Buat Deskripsi Otomatis AI_) → lihat pesanan `LUNAS` beserta catatan custom warna di `/dashboard/pesanan` → ubah status ke `DIKEMAS`, lalu `DIKIRIM` + input kurir & nomor resi.

---

## 3. Design Tokens

### A. Palet Warna (Terkalibrasi WCAG 2.2 AA)

- **Storefront & Transaksi:** Latar hangat `#FAF7F2` mencerminkan serat benang katun alami.
- **Dashboard Admin (`/dashboard/*`):** Latar netral datar `#F7F7F5` (_flat surface_, DILARANG memakai tekstur latar) agar data stok, harga, dan status mudah dipindai.
- **Catatan Kalibrasi:** Warna terakota asli `#C86D51` hanya memiliki kontras `3,64:1` terhadap putih (gagal WCAG AA untuk teks normal `4,5:1`). Karena itu, token tombol/teks aksi WAJIB menggunakan **`#A84E32`** (`5,53:1`), sedangkan `#C86D51` dikhususkan sebagai aksen dekoratif/ikon besar (_SC 1.4.11_ `≥ 3:1`). _(Sumber: Video 2 — WCAG 2.2 SC 1.4.3 & 1.4.11, Video 3)_

#### Tabel Token Warna & Audit Kontras WCAG 2.2

| Token CSS                         | Hex                   | Peran Penggunaan                                              | Pasangan Uji (Teks / Latar)                     | Rasio Kontras                     | Status WCAG 2.2          |
| :-------------------------------- | :-------------------- | :------------------------------------------------------------ | :---------------------------------------------- | :-------------------------------- | :----------------------- |
| `--bg-storefront`                 | `#FAF7F2`             | Latar utama halaman publik & transaksi                        | —                                               | —                                 | Latar Utama              |
| `--bg-admin`                      | `#F7F7F5`             | Latar datar dashboard admin                                   | —                                               | —                                 | Latar Admin              |
| `--surface`                       | `#FFFFFF`             | Kartu, modal, bottom sheet, tabel, dropdown                   | —                                               | —                                 | Permukaan                |
| `--text-primary`                  | `#2D2A26`             | Judul, isi utama, angka harga                                 | `#2D2A26` di `#FAF7F2` / `#FFFFFF` / `#F7F7F5`  | `13,36:1` / `14,28:1` / `13,31:1` | **LOLOS AAA**            |
| `--text-muted`                    | `#5C564E`             | Label sekunder, meta, breadcrumb, placeholder                 | `#5C564E` di `#FAF7F2` / `#FFFFFF` / `#F7F7F5`  | `6,79:1` / `7,25:1` / `6,76:1`    | **LOLOS AA+**            |
| `--primary`                       | `#A84E32`             | Tombol CTA utama, tab aktif, tautan aktif                     | `#FFFFFF` di `#A84E32` · `#A84E32` di `#FAF7F2` | `5,53:1` · `5,17:1`               | **LOLOS AA**             |
| `--primary-hover`                 | `#8E3F27`             | State hover/pressed tombol CTA utama                          | `#FFFFFF` di `#8E3F27`                          | `7,27:1`                          | **LOLOS AAA**            |
| `--primary-decorative`            | `#C86D51`             | Ikon dekoratif, garis aksen, ilustrasi (bukan teks kecil)     | `#C86D51` di `#FFFFFF` · `#C86D51` di `#FAF7F2` | `3,64:1` · `3,41:1`               | **LOLOS SC 1.4.11 (UI)** |
| `--secondary`                     | `#4A6855`             | Teks _handmade_, indikator sukses, aksen sage                 | `#FFFFFF` di `#4A6855` · `#4A6855` di `#FAF7F2` | `6,17:1` · `5,78:1`               | **LOLOS AA**             |
| `--secondary-tint`                | `#E8F0EB`             | Latar badge halus sage (`SELESAI` / info handmade)            | `#4A6855` di `#E8F0EB`                          | `5,32:1`                          | **LOLOS AA**             |
| `--danger`                        | `#B33535`             | Tombol hapus, error validasi, stok habis                      | `#FFFFFF` di `#B33535` · `#B33535` di `#FAF7F2` | `6,04:1` · `5,65:1`               | **LOLOS AA**             |
| `--danger-tint`                   | `#FEE2E2`             | Latar alert/badge error & `DIBATALKAN`                        | `#B33535` di `#FEE2E2`                          | `4,94:1`                          | **LOLOS AA**             |
| `--warning-text` / `--warning-bg` | `#92400E` / `#FEF3C7` | Status `MENUNGGU_PEMBAYARAN`, badge `PO` / stok terbatas      | `#92400E` di `#FEF3C7`                          | `6,37:1`                          | **LOLOS AA**             |
| `--info-text` / `--info-bg`       | `#1E40AF` / `#DBEAFE` | Status `DIKEMAS` & info sistem                                | `#1E40AF` di `#DBEAFE`                          | `7,15:1`                          | **LOLOS AAA**            |
| `--success-text` / `--success-bg` | `#166534` / `#DCFCE7` | Status `LUNAS` & konfirmasi berhasil                          | `#166534` di `#DCFCE7`                          | `6,49:1`                          | **LOLOS AA**             |
| `--shipped-text` / `--shipped-bg` | `#3730A3` / `#E0E7FF` | Status `DIKIRIM` (dalam pengiriman)                           | `#3730A3` di `#E0E7FF`                          | `8,06:1`                          | **LOLOS AAA**            |
| `--expired-text` / `--expired-bg` | `#404040` / `#E5E5E5` | Status `KADALUARSA`                                           | `#404040` di `#E5E5E5`                          | `8,23:1`                          | **LOLOS AAA**            |
| `--border-warm`                   | `#E8E1D7`             | Pemisah dekoratif & garis kartu storefront                    | Dekoratif (bukan batas input interaktif)        | `1,30:1`                          | Dekoratif Saja           |
| `--border-control`                | `#8C8275`             | Garis tepi input, checkbox, tombol outline, swatch            | `#8C8275` di `#FFFFFF` · `#8C8275` di `#FAF7F2` | `3,77:1` · `3,53:1`               | **LOLOS SC 1.4.11 (UI)** |
| `--focus-ring`                    | `#A84E32`             | Indikator fokus keyboard (`outline: 2px solid`, offset `2px`) | `#A84E32` di `#FFFFFF` / `#FAF7F2`              | `5,53:1` / `5,17:1`               | **LOLOS SC 2.4.13**      |

#### Deklarasi CSS Variables (`src/app/globals.css`)

    :root {
      --bg-storefront: #FAF7F2;
      --bg-admin: #F7F7F5;
      --surface: #FFFFFF;
      --text-primary: #2D2A26;
      --text-muted: #5C564E;
      --primary: #A84E32;
      --primary-hover: #8E3F27;
      --primary-decorative: #C86D51;
      --secondary: #4A6855;
      --secondary-tint: #E8F0EB;
      --danger: #B33535;
      --danger-tint: #FEE2E2;
      --border-warm: #E8E1D7;
      --border-control: #8C8275;
      --focus-ring: #A84E32;
    }

### B. Tipografi

Gunakan `Plus Jakarta Sans` (dimuat lewat `next/font/google` di `src/app/layout.js`). WAJIB terapkan hierarki jelas agar pengguna memindai (_scan_), bukan membaca datar (_Sumber: Video 7_). Pembatasan ketebalan: mayoritas `400`/`500`, `600` untuk harga/judul halaman/KPI, dan `700` **hanya** untuk Hero Headline & Total Bayar akhir.

| Token / Elemen             | Ukuran Mobile / Desktop | Line Height | Weight    | Kelas Tailwind                                             |
| :------------------------- | :---------------------- | :---------- | :-------- | :--------------------------------------------------------- |
| `display-hero`             | `24px` / `36px`         | `1.2`       | `700`     | `text-2xl lg:text-4xl font-bold tracking-tight`            |
| `heading-page`             | `20px` / `24px`         | `1.3`       | `600`     | `text-xl lg:text-2xl font-semibold`                        |
| `heading-section`          | `16px` / `18px`         | `1.35`      | `500`     | `text-base lg:text-lg font-medium`                         |
| `body-default`             | `14px` / `14px`         | `1.55`      | `400`     | `text-sm font-normal`                                      |
| `card-title`               | `14px` / `14px`         | `1.4`       | `500`     | `text-sm font-medium`                                      |
| `price-card` / `price-pdp` | `14px` / `20px`         | `1.3`       | `600`     | `font-semibold tabular-nums`                               |
| `label-control`            | `13px–14px`             | `1.2`       | `500`     | `text-sm font-medium`                                      |
| `meta-badge`               | `12px` / `12px`         | `1.3`       | `400–500` | `text-xs font-medium`                                      |
| `nav-bottom-label`         | `11px` (`10–12px`)      | `1.1`       | `500`     | `text-[11px] leading-none font-medium` _(Sumber: Video 3)_ |

### C. Spacing, Layout, Radius, Bayangan & Ikon

| Kategori                                        | Token                                            | Nilai Konkret                                                                                                                                                | Aturan Pemakaian                                                                                                        |
| :---------------------------------------------- | :----------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------- |
| **Layout Margin**                               | `container-px`                                   | Mobile `16px` (`px-4`), Tablet `24px` (`sm:px-6`), Desktop `32px` (`lg:px-8`)                                                                                | Full-width fluid; khusus `/tentang` teks cerita `max-w-3xl`, kartu `/masuk` `max-w-md`                                  |
| **Spacing Grid**                                | `space-xs / sm / md / lg / xl`                   | `4px` / `8px` / `12px` / `16px` / `24px` / `32px`                                                                                                            | Kelipatan `4px`; jarak antar kartu katalog `12px` mobile / `20px` desktop                                               |
| **Border Radius** _(Seragam — Sumber: Video 7)_ | `radius-sm / md / lg / full`                     | Input & tombol `8px` (`rounded-lg`); Kartu & modal `12px` (`rounded-xl`); Bottom sheet `16px` atas (`rounded-t-2xl`); Chip & badge `9999px` (`rounded-full`) | DILARANG mencampur kartu `4px` dengan kategori lingkaran secara acak                                                    |
| **Elevation / Shadow**                          | `shadow-card` / `shadow-sheet` / `shadow-sticky` | Kartu: border `1px` tanpa shadow berat; Dropdown/Sheet: `0 8px 24px rgba(45,42,38,0.10)`; Kolom sticky admin: `6px 0 12px -6px rgba(45,42,38,0.12)`          | Utamakan pemisah border halus agar ringan di HP murah                                                                   |
| **Ikon** _(Sumber: Video 3, Video 7)_           | `icon-sm / md / lg`                              | `16px` (inline), `20px` (tombol/form), `24px` (navigasi bawah & kategori)                                                                                    | WAJIB satu keluarga: `lucide-react` (`strokeWidth={1.75}`); ikon kategori ringan agar tidak bersaing dengan foto produk |

### D. Identitas Logo Resmi (Wordmark — Fixed)

Logo resmi **Ei's Simple Art** ditetapkan dalam bentuk **typographic wordmark murni berbasis kode** (tanpa aset gambar/PNG/SVG ikon terpisah) agar ringan, tajam di semua resolusi layar, dan seragam di seluruh halaman (Storefront, `/masuk`, maupun `/dashboard`).

#### 1. Spesifikasi Baku Wordmark

| Atribut                | Ketentuan Resmi (Fixed)                                                                                              | Keterangan / Aksesibilitas                                                                                                                 |
| :--------------------- | :------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------- |
| **Teks Resmi**         | `Ei's Simple Art` (di JSX: `Ei&apos;s Simple Art`)                                                                   | Wajib _Title Case_, tanpa variasi singkatan atau huruf kapital semua                                                                       |
| **Tipografi**          | `Plus Jakarta Sans` (`font-sans`, mewarisi `--font-plus-jakarta-sans`)                                               | Tidak boleh mengganti jenis font khusus untuk logo                                                                                         |
| **Ukuran & Bobot**     | Mobile `18px` (`text-lg`), Tablet/Desktop `20px` (`md:text-xl`), Weight `600` (`font-semibold`)                      | Diikuti `tracking-tight` (`-0.025em`)                                                                                                      |
| **Warna Default**      | `text-[var(--text-primary)]` (`#2D2A26`)                                                                             | Kontras `14,28:1` di `#FFFFFF` · `13,36:1` di `#FAF7F2` (LOLOS AAA)                                                                        |
| **Warna Hover**        | `transition-colors hover:text-[var(--primary)]` (`#A84E32`)                                                          | Kontras `5,53:1` di `#FFFFFF` · `5,17:1` di `#FAF7F2` (LOLOS AA)                                                                           |
| **Focus Ring**         | `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2` | Sesuaikan `focus-visible:ring-offset-[...]` dengan warna latar induk (`--surface`, `--bg-storefront`, atau `--bg-admin`) — LOLOS SC 2.4.13 |
| **Target Sentuh**      | `inline-flex min-h-11 shrink-0 items-center rounded-lg`                                                              | Tinggi minimal `44px` (WCAG 2.2 & ramah jempol mobile)                                                                                     |
| **Padding & Perataan** | Navbar: `px-1`; Footer / header kolom kiri: tanpa `px-*` agar rata kiri sejajar paragraf di bawahnya                 | `shrink-0` wajib dipertahankan di kontainer flex agar tidak menyusut                                                                       |

#### 2. Kode Referensi Baku (Wajib Dipakai Seluruh Tim)

**a. Varian Navbar (`PublicNavbar.jsx`) — interaktif ke `/`:**

```jsx
<Link
  className="inline-flex min-h-11 shrink-0 items-center rounded-lg px-1 text-lg font-semibold tracking-tight text-[var(--text-primary)] transition-colors hover:text-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] md:text-xl"
  href="/"
>
  Ei&apos;s Simple Art
</Link>
```

**b. Varian Footer (`Footer.jsx`) — rata kiri tanpa padding horizontal:**

```jsx
<Link
  className="inline-flex min-h-11 items-center rounded-lg text-lg font-semibold tracking-tight text-[var(--text-primary)] transition-colors hover:text-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] md:text-xl"
  href="/"
>
  Ei&apos;s Simple Art
</Link>
```

**c. Varian Konteks Khusus (`/masuk` & Sidebar `/dashboard`):**

- Di `/masuk` (latar `--bg-storefront` atau kartu `--surface`): gunakan kelas wordmark yang sama dan sesuaikan `focus-visible:ring-offset-[var(--bg-storefront)]` bila diletakkan langsung di atas latar halaman.
- Di Sidebar `/dashboard`: gunakan wordmark yang sama menuju `/dashboard` (atau `/`), dan jika perlu penanda peran admin, letakkan label `Admin` terpisah di bawah/sampingnya sebagai teks `text-xs font-medium text-[var(--text-muted)]` — bukan mengubah teks logo.

#### 3. Aturan Penggunaan (Do / Don't)

- **WAJIB:** Gunakan persis tulisan `Ei's Simple Art`, warna token `--text-primary` / `--primary`, dan tinggi target ketuk minimal `min-h-11` (`44px`) untuk setiap logo yang dapat diklik.
- **WAJIB:** Gunakan elemen `<Link>` (bukan `<h1>`) pada Navbar dan Footer agar tag `<h1>` tetap dicadangkan untuk judul utama konten tiap halaman.
- **DILARANG:** Mengubah ejaan atau kapitalisasi (`EI'S SIMPLE ART`, `ei's simple art`, `Eis Simple Art` tanpa apostrof).
- **DILARANG:** Menambahkan ikon benang/rajut, kotak latar berwarna, gradasi teks, _drop shadow_, atau font berbeda pada wordmark tanpa pembaruan resmi di dokumen ini.
- **DILARANG:** Memakai warna `--primary-decorative` (`#C86D51`) pada teks wordmark karena tidak lolos kontras WCAG 2.2 AA untuk teks normal (`3,64:1`).

---

## 4. Spesifikasi Komponen UI

### 4.1 Bottom Navigation Bar (Mobile `< 768px`)

- **Sumber:** Video 3 (11 tip artikel resmi `uxpeak`), Video 2 (WCAG 2.2).
- **Tujuan:** Akses 1-jempol ke halaman inti pembeli tanpa membuka menu hamburger.
- **Kapan Tampil:** WAJIB tampil di `/`, `/katalog`, `/tentang`, `/pesanan`, `/profil`. WAJIB disembunyikan pada `/produk/[slug]`, `/keranjang`, `/checkout`, `/masuk`, dan `/dashboard/*` agar tidak menabrak _Sticky Bottom Action Bar_ atau alur fokus.
- **Anatomi & Ukuran:**
  - Maksimal **5 tab**: `Beranda` (`Home`), `Katalog` (`LayoutGrid`), `Keranjang` (`ShoppingBag` + badge jumlah), `Pesanan` (`Package`), `Akun` (`User`). _(DILARANG > 5 tab.)_
  - Tinggi bar: `64px` + `env(safe-area-inset-bottom)` (`±34px` pada perangkat ber-_home indicator_).
  - Target sentuh tiap tab: WAJIB **`≥ 44×44 px`** (idealnya lebar `20%`, tinggi `56px`).
  - Ikon `24×24 px`, label **1 baris (`whitespace-nowrap truncate`)** ukuran `11px` (`10–12px`).
  - Pemisah atas WAJIB jelas: `border-t border-[#E8E1D7]` + latar `#FFFFFF`.
- **States:**
  - **Default (Non-aktif):** Ikon outline `#5C564E` + teks `400` `#5C564E`.
  - **Active (WAJIB minimal 2 pembeda visual):** Ikon _filled_/tebal `#A84E32` + teks `600` `#A84E32` + indikator pil atas `24×3 px` `#A84E32`.
  - **Badge Notifikasi:** Hanya di sudut kanan atas ikon `Keranjang` (jumlah item `> 0`) atau `Pesanan` (ada `MENUNGGU_PEMBAYARAN`/`DIKIRIM`); diameter `≥ 18px`, latar `#A84E32`, teks `#FFFFFF` `10px` tebal, border luar `2px solid #FFFFFF`.
  - **Focus (Keyboard):** Ring `2px solid #A84E32`.
- **Do / Don't:**
  - **WAJIB:** Pakai simbol universal (kaca pembesar untuk cari, tas/keranjang untuk keranjang).
  - **DILARANG:** Membungkus tiap tab dengan kotak dekoratif, memberi warna berbeda per tab, atau membuat label turun 2 baris.

### 4.2 Kartu Produk (Grid & Compact List) + Layout Switch

- **Sumber:** Video 7 (Studi Kasus 1 level Senior & Staff), Video 1, Konsep Opsi 1 Ei's Simple Art.
- **Tujuan:** Membantu pembeli memindai visual rajutan, harga, dan ketersediaan secara cepat tanpa teks bertabrakan dengan foto.
- **Anatomi (Wajib Teks di Bawah Foto — Pola Staff / Uber Eats):**
  - **Mode Grid (Default — `grid-cols-2 md:grid-cols-3 lg:grid-cols-4`):**
    1. Foto produk rasio **`1:1` (`aspect-square`, minimal lebar `150px` di HP — DILARANG thumbnail `56px`)**, sudut atas `rounded-t-xl`, `object-cover`.
    2. Area teks berlatar `#FFFFFF` (`padding: 12px`): badge pembeda opsional (maksimal 1–2 badge: **`Bisa Custom`** warna `#4A6855` di `#E8F0EB`, **`PO X hari`** warna `#92400E` di `#FEF3C7`, atau **`Sisa X`** bila stok `1–3`), judul maksimal 2 baris (`line-clamp-2 min-h-[2.5rem]`, `14px` Medium `#2D2A26`), harga `14px` Semibold `#2D2A26` (`tabular-nums`).
    3. **Aturan Opsi 1:** Kartu di Beranda & Katalog **DILARANG** menampilkan badge _"100% Handmade"_ agar tidak _badge fatigue_. Produk kategori _Alat & Bahan_ (`isHandmade = false`, `bisaCustom = false`) **DILARANG** menampilkan badge _Bisa Custom_.
  - **Mode Compact List (`grid-cols-1 gap-3`):** Foto kotak `88×88 px` di kiri (`rounded-lg`), blok judul + badge pembeda + harga + status stok di kanan; memudahkan perbandingan cepat di HP.
  - **Layout Switch:** Tombol toggle `Grid` / `List` (`44×44 px` tiap tombol) di baris kontrol `/katalog` berdampingan dengan jumlah hasil dinamis (`"Menampilkan 12 produk"`).
- **States:**
  - **Default:** Border `1px solid #E8E1D7`, latar `#FFFFFF`.
  - **Hover (Desktop):** Border `#8C8275`, transisi ringan `150ms`.
  - **Stok Habis (`stok === 0`):** Overlay semi-transparan tipis + pill `"Stok Habis"` (`#B33535` di `#FEE2E2`) pada sudut atas foto; tetap bisa diklik untuk melihat detail/opsi custom jika `bisaCustom = true`.
  - **Loading:** Skeleton `aspect-square` + 2 baris teks `animate-pulse bg-[#E8E1D7]/70`.
  - **Focus:** Ring `2px solid #A84E32`.
- **Do / Don't:**
  - **DILARANG** menaruh judul/harga di atas foto (tidak terbaca pada foto UMKM yang terang/ramai).
  - **DILARANG** menampilkan angka rating atau _"500+ terjual"_ palsu.

### 4.3 Pencarian & Filter (Custom Suggestions + Single Bottom Sheet)

- **Sumber:** Video 7 (Studi Kasus 2 level Mid–Staff), Video 6.
- **Tujuan:** Mempersempit produk secara fleksibel sambil pembeli mencari tahu apa yang diinginkan, tanpa kehilangan konteks daftar hasil.
- **Anatomi Pencarian:**
  - Input tinggi `≥ 44px`, border `1px solid #8C8275` (SC 1.4.11), _placeholder_ spesifik: **`"Cari amigurumi, dompet rajut, atau benang..."`** _(bukan sekadar "Cari...")_.
  - **Custom Dropdown Suggestions:** Panel `#FFFFFF` `rounded-xl shadow-sheet`. Fokus kosong → chip _Pencarian Populer_ (`Amigurumi`, `Gantungan Kunci`, `Dompet`, `Benang T-shirt`). Saat mengetik (debounce `250–300ms`) → grup **Kategori** (chip) + **Produk** (maks 5 baris: thumbnail `40×40`, judul, harga) + tautan _"Lihat semua hasil untuk '...'"_. Dukung `ArrowUp`, `ArrowDown`, `Enter`, `Escape`.
- **Anatomi Filter (1 Bottom Sheet Mobile / Sidebar Desktop — DILARANG Multi-Halaman):**
  - **Mobile:** `fixed inset-0 z-50` overlay gelap + _bottom sheet_ (`max-h-[85dvh] rounded-t-2xl bg-white`) berisi seluruh kontrol dalam **1 kali scroll**:
    1. **Kategori:** Checkbox/chip (`Boneka`, `Tas`, `Dompet`, `Aksesoris`, `Alat & Bahan`) dengan jumlah hasil per opsi bila tersedia.
    2. **Rentang Harga:** Input angka `Min` & `Maks` Rupiah + tombol cepat preset (_Di bawah Rp25.000_, _Rp25.000–Rp100.000_, _Di atas Rp100.000_). DISARANKAN menampilkan mini histogram/indikator kisaran harga bila katalog bertumbuh.
    3. **Sifat Produk:** Chip multi-pilih **`Hanya Produk Handmade`**, **`Bisa Custom`**, **`Ready Stock`** (`stok > 0`).
    4. **Warna / Bahan (jika terisi di katalog):** Chip pilih cepat (DILARANG memakai stepper `+/−` untuk memilih opsi kategori/filter).
    5. **Urutkan:** Chip `Terbaru`, `Harga Terendah`, `Harga Tertinggi`.
  - **Footer Sticky Sheet:** Tombol sekunder `"Reset"` + tombol utama dinamis **`"Tampilkan X produk"`** (`#A84E32`, tinggi `48px`) yang memperbarui angka `X` saat filter diubah (memakai _debounce_ ringan agar ramah backend).
  - **Active Filter Chips:** Filter aktif tampil di atas grid katalog sebagai chip yang dapat dihapus 1-klik (`×`).
- **States:** Default, Active (chip berlatar `#A84E32` teks `#FFFFFF`), Loading (angka di tombol menampilkan indikator hitung ringan), Error (pesan gagal memuat filter + coba lagi), Disabled (`Tampilkan 0 produk` → arahkan klik _Reset_).

### 4.4 Halaman Produk — PDP (`/produk/[slug]`)

- **Sumber:** Video 1 (5 pertanyaan pembeli & _imagination gap_), Video 6 + Baymard (_in scale_, _human model_, hindari _horizontal tabs_), Video 8 (checklist PDP).
- **Tujuan:** Menjawab seluruh keraguan tentang tekstur, ukuran asli, keaslian handmade, waktu pengerjaan, dan cara perawatan tepat sebelum tombol beli.
- **Checklist Elemen Wajib PDP (Urutan Vertikal — DILARANG Horizontal Tabs yang Menyembunyikan Info):**
  1. **Breadcrumb & Tombol Kembali:** `Beranda / Katalog / [Kategori] / [Nama Produk]` + tombol `←` (`44×44 px`) di mobile.
  2. **Galeri Foto Interaktif (Carousel + Zoom):**
     - Foto utama (`aspect-square`, skala proporsional saat _mobile landscape_).
     - Thumbnail galeri di bawah foto utama untuk menampilkan: **(a)** foto produk penuh, **(b)** **foto close-up tekstur & jahitan rajut**, dan **(c)** **foto skala/pemakaian (_in scale_ / dipegang tangan / _human model_)**.
  3. **Identitas & Kredibilitas Jujur:**
     - Jika `isHandmade === true`: baris keterangan halus (`12px`, ikon kecil, teks `#4A6855`): **`"Dibuat 100% handmade di Ciawigebang, Kuningan"`**. _(DILARANG tampil jika `isHandmade === false`.)_
     - Judul produk (`20px–24px` Semibold), Harga (`20px` Semibold `#A84E32`, `tabular-nums`).
     - **Status Stok Jujur:**
       - `stok > 3`: `"Tersedia (X pcs)"` (`#4A6855`).
       - `stok 1–3`: `"Stok terbatas: tinggal X pcs"` (`#92400E` di `#FEF3C7` — WAJIB berasal dari stok database asli).
       - `stok === 0` & `bisaCustom === true`: `"Slot pengerjaan sedang penuh / stok habis"` + tombol `"Tanya Slot via WhatsApp"` (tanpa tombol beli).
       - `stok === 0` & `bisaCustom === false`: `"Stok sedang habis"` (`#B33535`).
  4. **Pemilih Varian Warna & Opsi Custom** _(lihat 4.5)_.
  5. **Blok Aksi Utama & Komunikasi Custom:**
     - Desktop: Stepper jumlah (`−` `1` `+`, masing-masing `44×44 px`) + 1 tombol CTA utama **`"Tambah ke Keranjang"`** (atau **`"Pesan Pre-Order"`** jika `estimasiHariPo` terisi dan `stok > 0`; tombol beli nonaktif jika `stok === 0`).
     - Mobile: **Sticky Bottom Action Bar** (`fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E8E1D7] p-3`) berisi tombol CTA utama tinggi `48px`.
     - Khusus `bisaCustom === true`: tombol sekunder outline (`border-[#4A6855] text-[#4A6855]`) **`"Tanya / Diskusi Custom via WhatsApp"`** menuju `https://wa.me/6288270883456?text=...` dengan pesan otomatis berisi nama produk.
  6. **Spesifikasi Produk Handmade (Blok Terbuka / Accordion Rapi — Bukan Tab Horizontal):**
     - **Deskripsi Produk** (dari database / draf AI Gemini yang sudah diaudit).
     - **Detail Rajutan & Perawatan** (khusus `isHandmade === true`, atau detail spesifikasi untuk _Alat & Bahan_): **Bahan Benang**, **Ukuran**, **Estimasi Waktu Pengerjaan** (`Ready Stock` / `Pre-Order X hari kerja`), dan **Cara Perawatan/Cuci** (mis. cuci tangan air dingin, jangan diperas kuat, jemur mendatar).
  7. **Blok Kepercayaan & Transparansi (Khusus Konteks Lokal):**
     - **Pengiriman Transparan:** Estimasi ongkir mulai Rp12.000 (Jawa Barat) — hitung tepat di halaman Checkout sesuai Provinsi/Kota.
     - **Kebijakan Garansi Retur:** Ringkasan 3×24 jam + wajib video _unboxing_ tanpa jeda; catatan jelas bahwa **pesanan custom tidak dapat diretur karena perubahan selera**, hanya cacat produksi/salah kirim.
     - **Kartu Ringkas Pembuat:** Foto proses rajut/lokasi usaha rumahan di Ciawigebang, Kuningan + tautan ke `/tentang`.
  8. **Produk Terkait / Rekomendasi:** Grid vertikal 2 kolom mobile / 4 kolom desktop (DISARANKAN menguji format grid vertikal vs _horizontal scroll_ — _Sumber: Video 8_).
- **States:** Loading (`loading.js` skeleton PDP), Error (`error.js` + Coba Lagi), Not Found (`notFound()` memanggil `not-found.js`), Submitting (tombol `disabled` + `"Menambahkan..."`).

### 4.5 Pemilih Varian Warna & Opsi Custom

- **Sumber:** Video 1 (_visual swatches_ + micro-copy penjelas), Konsep Ei's Simple Art.
- **Tujuan:** Mencegah kesalahan pilih warna benang dan memudahkan permintaan custom tanpa kebingungan.
- **Anatomi & Ukuran:**
  - **Varian Warna (`pilihanWarna`):** WAJIB memakai **visual swatch** (`min 44×44 px` area sentuh), bukan `<select>` dropdown untuk `≤ 6` warna. Jika tersedia foto potongan benang asli, tampilkan sebagai tekstur lingkaran `28×28 px` di dalam pill bersama nama warna (`"Krem"`, `"Terakota"`, `"Sage"`). Jika `> 6` warna, tampilkan baris _wrap_ rapi atau tombol `"Lihat semua warna"`.
  - **Micro-copy Penjelas:** Tampilkan keterangan singkat di bawah swatch aktif (mis. _"Warna benang asli bisa sedikit berbeda ±5% karena pencahayaan layar"_).
  - **Opsi Custom (Hanya dirender jika `produk.bisaCustom === true`):**
    - **Progressive Disclosure:** Toggle/checkbox `"Tambah catatan custom (warna/ukuran/nama)"` — saat dicentang, kolom `textarea` terbuka dengan _placeholder_ konkret (_"Contoh: Ganti pita warna sage, tambah inisial huruf R"_) + penghitung karakter (`0/200`) + info estimasi hari pengerjaan (`estimasiHariPo`).
    - **Aturan Keras:** Untuk produk _Alat & Bahan_ (`bisaCustom === false`), seluruh blok ini DILARANG dirender dan server WAJIB memaksa `catatanCustom = ""`.
- **States:** Default (border `#8C8275`), Selected (border `2px solid #A84E32`, latar tint lembut, ikon centang), Disabled/Habis (coret + opacity `50%` + `aria-disabled="true"`), Error (jika warna wajib belum dipilih → border `#B33535` + pesan teks di bawah grup swatch).

- **Varian Alat & Bahan:** `pilihanWarna` juga dipakai untuk ukuran (mis. hakpen `3.0 mm`). Untuk kategori ini beri label **"Varian"** dan tampilkan chip teks, bukan swatch warna.

### 4.6 Keranjang, Login Cepat & Checkout (`/keranjang`, `/masuk`, `/checkout`)

- **Sumber:** Video 4 (Cake Equity real-time validation), Video 5 (Granola 2-screen login), Video 6 (Usability Geek breadcrumb & edit progres), Video 9 (hindari aturan password ekstrem).
- **Tujuan:** Menyelesaikan transaksi secepat mungkin dengan transparansi total harga + ongkir dan tanpa kehilangan isian form.
- **Anatomi:**
  - **Stepper 4 Langkah (`TransactionStepper`)** di bagian atas: `1. Keranjang` → `2. Pengiriman` → `3. Pembayaran` → `4. Selesai` (langkah sebelumnya dapat diklik untuk kembali tanpa menghapus isi keranjang; tata letak grid 4 kolom aman di `360px` tanpa _horizontal overflow_).
  - **Login Cepat (`/masuk` — Better Auth):**
    - Browsing 100% bebas tanpa login (_Guest Browsing_). Saat pengguna belum login menekan _Tambah ke Keranjang_ atau _Checkout_, arahkan ke `/masuk?returnTo=<path>` lalu otomatis kembalikan ke halaman asal setelah berhasil login.
    - **Tombol Google OAuth:** WAJIB berlatar putih `#FFFFFF`, border `1px solid #8C8275`, teks `#2D2A26`, ikon Google resmi, tinggi `48px` (opsi tercepat 1-klik ala Granola).
    - **Form Email & Password:** Aturan password manusiawi (minimal 8 karakter; DILARANG aturan ekstrem 12+ karakter rumit tanpa angka berurutan — _Sumber: Video 9_) dilengkapi **indikator validasi _real-time_** yang berubah centang hijau `#4A6855` saat mengetik (_Sumber: Video 4_).
  - **Keranjang (`/keranjang`):**
    - **Header Fokus:** Sticky header sederhana (`←` kembali + judul dinamis `"Keranjang Belanja (X Produk)"`), tanpa logo wordmark, search bar, navbar utama, bottom nav, maupun footer agar pembeli fokus menyelesaikan belanja.
    - **Bar Pilih Semua & Hapus Terpilih:** Checkbox `"Pilih Semua (X/Y)"` (mendukung status _indeterminate_) berdampingan dengan tombol `"Hapus Terpilih"` (dialog konfirmasi sebelum _bulk delete_ `DELETE /api/keranjang`).
    - **Kartu Item:** Bagian atas memuat checkbox pilih (`44×44 px`, border `#8C8275`), thumbnail `72–80 px`, judul & tombol hapus (`44×44 px`, dengan dialog konfirmasi) di kanan atas, harga satuan, badge warna & `PO X hari` serta status stok jujur, dan catatan custom (khusus `bisaCustom = true`). Baris bawah memuat **Subtotal item** di kiri berseberangan langsung dengan **stepper `−`/`+`** (`44×44 px`) di kanan agar rapi tanpa membungkus baris di mobile — _stepper cocok untuk mengubah jumlah yang sudah ada, Sumber: Video 7_.
    - **Ringkasan Belanja & Aksi Checkout:** Menghitung subtotal serta memblokir checkout hanya berdasarkan **item terpilih**; memakai panel kanan _sticky_ di desktop (`lg:sticky lg:top-20 lg:self-start`) dan _Sticky Bottom Bar_ di mobile dengan tautan `/checkout?items=id1,id2` dan tombol `"Lanjut ke Checkout"`.
  - **Checkout (`/checkout`):**
    - **Header Fokus:** sama seperti `/keranjang` (tanpa navbar, bottom nav, dan footer).
    - Menerima daftar ID item terpilih dari `/keranjang` melalui query parameter `?items=id1,id2` agar item yang tidak dicentang tetap tersimpan di keranjang.
    - Auto-fill nama & no HP dari `/profil` bila tersedia.
    - Dropdown **Provinsi** dimuat dari **API Wilayah Indonesia** di Server Component (`loading.js` & `error.js`), lalu dropdown **Kota/Kabupaten** dimuat dinamis di Client Component.
    - Ringkasan pembayaran menampilkan **Subtotal**, **Ongkos Kirim** (langsung terhitung transparan dari `TarifOngkir` + estimasi hari tiba saat Provinsi dipilih), dan **Total Bayar** (`Bold 700`).
    - 1 tombol CTA utama: **`"Bayar Sekarang"`** (membuka popup Midtrans Snap).
- **States:** Validasi _real-time_ saat `onBlur`/`onChange` (pesan spesifik di bawah input), Loading (tombol `disabled` + `"Memproses pembayaran..."`), Error (banner error jelas tanpa mengosongkan isian alamat).

### 4.7 Profil Usaha Rumahan Pengrajin (`/tentang` & Strip PDP)

- **Sumber:** Video 1 (kepercayaan autentik), Video 6 (_Show, Don't Tell_ & _omnichannel_ lokasi fisik), Konsep Ei's Simple Art.
- **Tujuan:** Membangun rasa percaya pembeli terhadap keaslian kerajinan tangan rumahan dan menjembatani layanan lokal _omnichannel_.
- **Anatomi (`/tentang`):**
  1. **Cerita Perajin & Foto Proses:** Foto nyata proses merajut/hasil karya + cerita singkat perjalanan **Ei's Simple Art** (3 lini usaha: Rajut Jadi, Alat & Bahan, Jasa Jahit/Permak).
  2. **Kartu Lokasi Rumahan & Omnichannel:** Alamat lengkap **Dusun Cimuda No.12, RT.1/RW.4, Desa Mekarjaya, Kec. Ciawigebang, Kab. Kuningan, Jawa Barat 45591**, jam operasional (09.00–17.00 WIB, tutup malam, konfirmasi WA sebelum berkunjung), dan tautan peta/petunjuk arah.
  3. **Kartu Khusus Jasa Jahit & Permak (Non-Checkout):** Penjelasan layanan desain, jahit baru, dan permak pakaian + 1 tombol CTA utama **`"Konsultasi Jahit via WhatsApp (0882-7088-3456)"`**.
  4. **Kartu Kebijakan Garansi Retur Barang Cacat:** Poin bernomor 1–4 yang mudah dibaca.
- **Do / Don't:** WAJIB menggunakan istilah jujur _"Usaha Rumahan"_ / _"Rumah Produksi"_ — DILARANG memakai kata _"Studio"_ atau foto stok generik tanpa keterangan.

### 4.8 Status Pesanan & Pengiriman Visual (`/pesanan` & `/dashboard/pesanan`)

- **Sumber:** Video 7 (Pendukung Medium `uxpeak` — _"Don't tell users the status. Show it."_).
- **Tujuan:** Menenangkan pembeli mengenai progres pembuatan rajutan dan pengiriman tanpa harus terus bertanya lewat chat.
- **Anatomi Kartu Pesanan Pembeli (`/pesanan`):**
  - Header: Kode pesanan (`ESA-...`), tanggal, dan **Badge Status** sesuai tabel warna Bagian 3A (`MENUNGGU_PEMBAYARAN`, `LUNAS`, `DIKEMAS`, `DIKIRIM`, `SELESAI`, `DIBATALKAN`, `KADALUARSA`).
  - **Visual Progress Stepper 4 Tahap:** `1. Dibayar` → `2. Dikemas / Dikerjakan` → `3. Dikirim` → `4. Selesai` (tahap selesai bertanda centang `#4A6855`, tahap aktif `#A84E32` dengan teks penjelas kontekstual, mis. _"Paket sedang dikirim via JNE — Resi: XXX"_ + tombol salin resi `44×44 px`).
  - Daftar ringkas produk (foto, judul, warna, catatan custom) + total bayar.
  - Tombol aksi kontekstual: **`"Lanjutkan Pembayaran"`** (jika `MENUNGGU_PEMBAYARAN`), **`"Pesanan Diterima"`** (jika `DIKIRIM`, dengan dialog konfirmasi), dan tautan bantuan WA jika butuh kendala pengiriman.
- **Anatomi Tabel Admin (`/dashboard/pesanan`, `/dashboard/produk`, `/dashboard/kategori`):**
  - **Desktop (`hidden md:block overflow-x-auto`):** Tabel datar dengan kolom pertama (Identitas) dan kolom terakhir (**Aksi**) bersifat `sticky` memakai shadow tepi tipis (`--surface` + `shadow-sticky`).
  - **Mobile (`grid grid-cols-1 gap-3 md:hidden`):** Tiap baris berubah menjadi kartu vertikal (Header: judul/kode + badge; Body: grid 2 kolom harga/stok/total; Footer: tombol aksi `≥ 44px`).
  - Setiap aksi hapus WAJIB membuka dialog konfirmasi sebelum memanggil `DELETE`.

### 4.9 Empty State, Loading, Error & 404

- **Sumber:** Video 4 (Todoist anti-blank empty state), Spesifikasi Tugas Besar Bagian 3.
- **Loading State (`loading.js`):** Skeleton _shimmer_ lembut (`animate-pulse bg-[#E8E1D7]/70`) yang meniru bentuk kartu/tabel asli. Tombol proses WAJIB `disabled` + label kerja aktif (_"Menyimpan..."_).
- **Empty State:** DILARANG menampilkan layar kosong putih tanpa arah. Wajib memuat: ikon halus `40px`, judul empatik, 1 kalimat saran, dan **1 tombol jalan keluar** (mis. _"Reset Filter"_, _"Jelajahi Katalog"_, atau pada admin kosong: _"+ Tambah Produk Pertama"_).
- **Error State (`error.js`):** Kartu border `#B33535`, ikon peringatan, pesan bahasa Indonesia bebas kode teknis mentah, dan tombol **`"Coba Lagi"`** (`reset()`).
- **Halaman 404 (`src/app/not-found.js`):** Pesan hangat bertema rajutan (_"Halaman atau produk yang kamu cari tidak ditemukan"_) + tombol kembali ke **Beranda** dan **Katalog**.

---

## 5. Pola Onboarding: Pembeli vs Pengelola (Admin UMKM)

Prinsip inti dari Video 4 & Video 5: **pisahkan total alur Pembeli (sependek mungkin) vs Admin UMKM (bertahap dengan checklist persisten)**. _(Catatan: angka 77% churn D3 di Video 5 berasal dari riset lama 2015 tanpa sitasi primer dan digunakan semata sebagai ilustrasi risiko drop-off, bukan metrik baku.)_

### A. Onboarding Pembeli (Pola Pendek — Adaptasi Amazon & Granola)

- **DILARANG _Government Form_:** Dilarang memasang _login wall_, survei panjang, _feature tour_ paksa, atau _popup_ izin notifikasi di 5 layar pertama _(Sumber: Video 4, Video 5)_.
- **Alur Target (≤ 2 layar saat mulai transaksi):**
  1. **Layar 0 (Langsung Nilai):** Pembeli mendarat di `/` atau `/katalog` dan langsung melihat produk rajut nyata.
  2. **Layar 1 (Saat butuh keranjang/checkout):** Halaman `/masuk` dengan tombol **Masuk dengan Google** (1-klik) atau Email/Password ringkas + validasi _real-time_.
  3. **Layar 2 (Kembali ke Konteks):** Otomatis kembali ke produk/keranjang yang tadi dibuka (`returnTo`). Lengkapi nomor HP & alamat hanya saat benar-benar dibutuhkan di `/checkout`.

### B. Onboarding Admin / Pemilik UMKM di `/dashboard` (Pola Bertahap — Adaptasi Monzo, Todoist & Mural)

- **Checklist Persisten 6 Langkah (bukan popup sekali tutup — _Sumber: Video 4, studi kasus Mural & Todoist_):** Tampil sebagai kartu progres ringkas di bagian atas `/dashboard` lengkap dengan _progress bar_ (`"3 dari 6 langkah selesai"`), tetap tersimpan hingga selesai, dan bisa dilipat (_collapse_) setelah 100%:
  1. **Akun Admin Aktif** _(tercentang otomatis saat login pertama)_
  2. **Periksa Info Usaha & Nomor WA** _(tautan cek halaman `/tentang`)_
  3. **Atur Kategori Produk** _(tercentang jika `totalKategori >= 1`)_
  4. **Unggah Produk Pertama** _(tercentang jika `totalProduk >= 1`; ada tombol AI Gemini untuk bantu menulis deskripsi)_
  5. **Cek Tarif Ongkir Wilayah** _(verifikasi `TarifOngkir` & fallback `DEFAULT`)_
  6. **Bagikan Tautan Toko** _(tombol 1-klik salin URL toko / bagikan ke WhatsApp)_
- **Sentuhan Manusiawi (_Sumber: Video 4 — Airbnb/Basecamp_):** Tampilkan kartu apresiasi singkat saat produk pertama berhasil diterbitkan (_"Karya pertamamu sudah tayang di katalog Ei's Simple Art!"_).
- **Permission Primer (_Sumber: Video 4 — Brilliant_):** Jika di masa depan aplikasi menambah izin notifikasi browser/kamera, WAJIB tampilkan layar penjelas manfaat sebelum memicu dialog izin sistem.

---

## 6. Standar Aksesibilitas (WCAG 2.2)

Seluruh halaman dan komponen WAJIB memenuhi kriteria berikut sebelum _merge_ ke `dev`/`main` _(Sumber: Video 2 — W3C WCAG 2.2, Video 3)_:

| Kriteria                        | Standar               | Aturan yang Dapat Dites (Lulus / Gagal)                                                                                                                                                                                                                    |
| :------------------------------ | :-------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **SC 1.4.3 Contrast (Minimum)** | AA                    | Semua teks `< 18pt` (`24px`) atau `< 14pt bold` WAJIB memiliki rasio kontras **`≥ 4,5:1`**; teks besar **`≥ 3:1`**. Diuji sesuai tabel Bagian 3A.                                                                                                          |
| **SC 1.4.11 Non-text Contrast** | AA                    | Ikon navigasi, garis batas input/checkbox (`#8C8275`), indikator tab aktif, dan batas _badge_ WAJIB memiliki kontras **`≥ 3:1`** terhadap warna di sebelahnya.                                                                                             |
| **SC 2.4.13 Focus Appearance**  | AAA (Disarankan kuat) | Seluruh tombol, tautan, input, dan swatch WAJIB menampilkan _focus ring_ keyboard `outline-2 outline-offset-2 outline-[#A84E32]` (`≥ 2 CSS px`, kontras `≥ 3:1`) saat ditekan `Tab`. DILARANG menulis `outline-none` tanpa pengganti `focus-visible:ring`. |
| **Target Sentuh Mobile**        | WCAG + Video 3        | Semua tombol, tab bottom nav, swatch warna, chip hapus, dan stepper WAJIB memiliki area ketuk minimal **`44×44 px`** dengan jarak antar target minimal `8px`.                                                                                              |
| **Semantik & Screen Reader**    | AA                    | Semua gambar produk memiliki `alt` deskriptif (nama produk + sudut foto); tombol ikon saja wajib memiliki `aria-label`; form error terhubung lewat `aria-describedby`; modal/bottom sheet mengunci fokus (_focus trap_) dan dapat ditutup dengan `Escape`. |
| **Pembeda Non-Warna**           | AA                    | Status error, tab aktif, dan status pesanan WAJIB menggunakan minimal 2 penanda (warna + ikon/teks/ketebalan) agar tetap jelas bagi pengguna buta warna.                                                                                                   |

---

## 7. Panduan Tulisan UI (UX Copy — Bahasa Indonesia)

- **Nada Suara (_Tone of Voice_):** Hangat, sopan, membumi (seperti penjual rumahan yang ramah), singkat, dan bebas jargon teknis (_"400 Bad Request"_, _"Null"_, _"Invalid Token"_ dilarang tampil ke pengguna). _(Sumber: Video 1, Video 4, Video 6)_
- **Aturan Tombol:** Mulai dengan **kata kerja jelas** yang menyatakan hasil, maksimal 3–4 kata.

| Konteks                   | Contoh WAJIB Dipakai                                                                               | Contoh DILARANG                            |
| :------------------------ | :------------------------------------------------------------------------------------------------- | :----------------------------------------- |
| **CTA Beranda**           | `Lihat Katalog` · `Tentang Usaha Kami`                                                             | `Klik Di Sini` · `Selengkapnya`            |
| **CTA PDP (Ready / PO)**  | `Tambah ke Keranjang` · `Pesan Pre-Order`                                                          | `Submit` · `Beli Cepat Sebelum Kehabisan!` |
| **CTA Konsultasi Custom** | `Tanya Custom via WhatsApp`                                                                        | `Hubungi CS`                               |
| **CTA Filter Sheet**      | `Tampilkan 12 produk`                                                                              | `Apply` · `OK`                             |
| **CTA Checkout**          | `Bayar Sekarang`                                                                                   | `Proses Transaksi`                         |
| **Error Input Kosong**    | `Nama penerima belum diisi.`                                                                       | `Field required`                           |
| **Error Upload Foto**     | `Ukuran foto maksimal 2 MB dengan format JPG, PNG, atau WebP.`                                     | `Upload failed (400)`                      |
| **Error Hapus Kategori**  | `Kategori ini masih dipakai 3 produk. Pindahkan produknya dulu sebelum menghapus.`                 | `Foreign key constraint error`             |
| **Error Jaringan / API**  | `Daftar wilayah sedang sulit dimuat. Silakan coba beberapa saat lagi.`                             | `Error 500 Internal Server Error`          |
| **Empty State Katalog**   | `Produk tidak ditemukan. Coba kata kunci lain atau hapus sebagian filter.` + tombol `Reset Filter` | `No data available`                        |
| **Empty State Keranjang** | `Keranjang belanjamu masih kosong. Yuk, lihat koleksi rajutan kami.` + tombol `Jelajahi Katalog`   | `0 items`                                  |
| **Helper Password**       | `Minimal 8 karakter agar akunmu tetap aman.`                                                       | `Must contain 12 chars, regex ^[A-Z]...`   |

---

## 8. Proses Desain & Checklist QA Sebelum Rilis

Menggabungkan kerangka _Double Diamond_ (Video 8) dan siklus 9+1 langkah _Design Process_ (Video 9):

### A. Tahap Desain Sebelum Coding Fitur Baru

1. **Rumuskan Masalah (Format 5W + Dampak):** Tulis singkat _Who, What, When, Where, Why_ + dampaknya ke pembeli/UMKM _(Sumber: Video 9)_.
2. **Audit Kompetitor Beranotasi & Prioritas _T-shirt Sizing_:** Ambil tangkapan layar pola rujukan, beri anotasi yang cocok/tidak cocok, lalu ukur skala kerja (_Small_: 1–2 minggu; _Large_: 1–2 bulan) _(Sumber: Video 8)_.
3. **Sketsa _Lo-Fi_ & Wireframe _Grayscale_ WAJIB Sebelum High-Fidelity:** Validasi tata letak tanpa warna lebih dulu agar diskusi fokus pada alur, bukan estetika _(Sumber: Video 8, Video 9)_.
4. **Uji Kegunaan (_Usability Testing_):** Jalankan **2–3 putaran uji** pada skenario inti (cari produk → pilih custom → checkout; admin tambah produk → ubah status) bersama calon pengguna terdekat/rekan tim; catat _success rate_, _error rate_, dan _completion time_ _(Sumber: Video 8, Video 9)_.

### B. Checklist Design QA (_Role: Creator → Validator_) Sebelum Merge PR

- [ ] **Kontras & Token:** Tidak ada hex acak di luar Bagian 3A; semua teks `≥ 4,5:1` dan border kontrol/ikon `≥ 3:1`.
- [ ] **Target Sentuh & Responsif:** Dicek pada lebar `360px` (mobile), `768px` (tablet), dan `1280px` (desktop); tidak ada _horizontal overflow_ di luar tabel admin; target sentuh `≥ 44×44 px`.
- [ ] **Aturan Bisnis Handmade:** Produk _Alat & Bahan_ (`isHandmade = false`) 100% bebas keterangan handmade, badge custom, dan catatan custom; kartu katalog bebas badge _"100% Handmade"_.
- [ ] **4 UI State Lengkap:** `loading.js`, `error.js`, _empty state_ dengan tombol jalan keluar, dan `not-found.js` berfungsi.
- [ ] **Gerbang Legal & Komunikasi (_Cross-Functional Review_):** Klaim _"100% handmade"_, alamat Ciawigebang Kuningan, nomor WA, harga produk, dan kebijakan garansi retur sudah terkonfirmasi pemilik UMKM _(Sumber: Video 1, Video 8)_.
- [ ] **Build & Console Bersih:** `npm run build` sukses tanpa error dan console browser bersih di URL Preview Vercel.

---

## 9. Metrik Keberhasilan (KPI)

_(Catatan: Angka studi kasus di video seperti `3,5× konversi` / `2% → 7%` Video 1 atau `77% churn D3` Video 5 adalah ilustrasi tanpa audit sumber primer dan TIDAK dipakai sebagai target kaku.)_

| Area                              | Metrik KPI yang Diukur                                                                                                                                             | Metode Pengukuran                                       | Sumber           |
| :-------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------ | :--------------- |
| **Halaman Produk (PDP)**          | (1) _Add-to-cart rate_ produk utama; (2) Klik / _add-to-cart_ dari produk rekomendasi; (3) _Conversion rate_ pembelian selesai                                     | Event tracking / analitik & data tabel `Pesanan`        | Video 8, Video 1 |
| **Onboarding Pembeli & Checkout** | _Time-to-tangible-value_ (detik ke produk pertama), _signup/checkout completion rate_, _error rate_ pada form alamat & password                                    | Usability test & log validasi                           | Video 5, Video 9 |
| **Onboarding Admin UMKM**         | Persentase penyelesaian 6 langkah checklist admin & waktu rata-rata menerbitkan 1 produk baru                                                                      | Status checklist & observasi pengguna UMKM              | Video 4, Video 9 |
| **Performa & Interaksi**          | _Page speed_ mobile, _scroll depth_ PDP, rasio penggunaan filter & _layout switch_                                                                                 | Lighthouse / analitik perilaku (mis. GTM)               | Video 6, Video 7 |
| **Pasca-Rilis (_Post-Launch_)**   | (1) Adopsi fitur (custom order, AI deskripsi); (2) Kepuasan pengguna; (3) Kemungkinan merekomendasikan; (4) **Jumlah pertanyaan/komplain berulang di WhatsApp CS** | Survei singkat pasca-terima barang & rekap chat WA UMKM | Video 6, Video 9 |

---

## 10. Anti-Pattern yang Dilarang

1. **DILARANG Pola Manipulatif (_Dark Patterns_):** Urgensi/countdown palsu (_"Tinggal 2 menit lagi!"_), angka stok palsu, atau badge rating/ulasan/terjual rekayasa (_Sumber: Video 1_).
2. **DILARANG Klaim Tanpa Verifikasi:** Menampilkan teks _"100% Handmade"_, Halal, atau garansi pada produk yang tidak sesuai (terutama kategori _Alat & Bahan_) (_Sumber: Video 1, Video 8_).
3. **DILARANG _Government Form_ & _Login Wall_ Paksa:** Memaksa pengunjung daftar/login, mengisi survei, atau melewati _feature tour_ sebelum melihat katalog (_Sumber: Video 4, Video 5_).
4. **DILARANG Teks di Atas Foto Produk & Thumbnail Terlalu Kecil (`56px`):** Merusak keterbacaan pada foto produk UMKM dan gagal menggugah minat (_Sumber: Video 7_).
5. **DILARANG Filter Multi-Halaman & Stepper untuk Memilih Opsi:** Membuka tiap filter di halaman penuh terpisah (butuh banyak ketukan) atau memakai `+/−` untuk memilih opsi selain mengubah jumlah barang (_Sumber: Video 7_).
6. **DILARANG _Horizontal Tabs_ di PDP:** Menyembunyikan deskripsi, cara perawatan, atau kebijakan retur di balik tab horizontal yang sering terlewat pembeli mobile (_Sumber: Video 6 — Baymard_).
7. **DILARANG _Blank Empty State_ & Aturan Password Ekstrem:** Halaman kosong tanpa tombol aksi atau syarat password rumit yang memicu _drop-off_ saat mendaftar (_Sumber: Video 4, Video 9_).
8. **DILARANG Bottom Nav > 5 Tab, Target < 44px, atau Label 2 Baris:** Memicu _mis-tap_ dan _choice paralysis_ di layar HP (_Sumber: Video 3_).

---

## 11. Matriks Penelusuran (Audit Aturan → Sumber)

| Aturan / Spesifikasi di `DESIGN.md`                                                                                                                                                                                                                                                        | Sumber Rujukan                                                            | Status Sumber                                                                             |
| :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------- |
| Etika anti-manipulasi, foto kontekstual (_imagination gap_), visual swatches + micro-copy, _progressive disclosure_ opsi custom, trust badge spesifik                                                                                                                                      | **Video 1** (`uxpeak`)                                                    | Deskripsi resmi + ringkasan _YouTube Summary_                                             |
| Kontras teks `≥ 4,5:1` (SC 1.4.3), non-teks `≥ 3:1` (SC 1.4.11), focus ring `≥ 2px` (SC 2.4.13)                                                                                                                                                                                            | **Video 2** — **WCAG 2.2** (`W3C`)                                        | Terverifikasi langsung standar W3C _(11 tip individual Video 2: **perlu data tambahan**)_ |
| Bottom nav maks 5 tab, target sentuh `≥ 44×44 px`, ikon `24px`, label 1 baris `10–12px`, minimal 2 pembeda aktif, badge kanan atas + outline, pemisah konten                                                                                                                               | **Video 3** (`uxpeak`)                                                    | Artikel resmi pendamping Medium (11 tip) _(transkrip video: **perlu data tambahan**)_     |
| Pisah flow pembeli (pendek) vs penjual (ber-progress), checklist persisten (Mural), anti-blank empty state (Todoist), validasi password real-time (Cake Equity), permission primer (Brilliant), sentuhan manusiawi (Airbnb/Basecamp)                                                       | **Video 4** (`Mobbin`)                                                    | Artikel resmi Mobbin + transkrip asli penuh                                               |
| Anti-pattern _"government form"_, aturan _time-to-tangible-value_, tes pengecualian 2 alasan, login cepat 2 layar (Granola)                                                                                                                                                                | **Video 5** (`Tim Gabe`)                                                  | Transkrip asli penuh _(klaim 77% D3 & $35M Cal AI hanya dicatat non-aturan)_              |
| Fungsionalitas di atas estetika, konten memimpin desain, _Show Don't Tell_, _omnichannel_ lokasi fisik, kecepatan mobile, audit GTM/umpan balik; + hindari _horizontal tabs_, foto _in scale_ & _human model_, proporsi landscape                                                          | **Video 6** (`Story of AMS`) + Pendukung **Baymard** & **Usability Geek** | _Auto-caption_ sebagian + _Fusion Taxes_ + riset Baymard terpisah                         |
| Pisah teks dari atas foto (Staff/Uber Eats), foto besar bukan `56px`, keseragaman radius, ikon kategori ringan, _layout switch_ Grid/List, _placeholder_ spesifik, filter 1 _bottom sheet_, tombol dinamis `"Tampilkan X produk"`, hindari stepper untuk filter; + pelacakan status visual | **Video 7** (`uxpeak`) + Pendukung Medium `uxpeak`                        | Transkrip asli penuh + artikel Medium terpisah                                            |
| Checklist PDP (galeri/zoom, detail, rekomendasi), _competitive audit_ beranotasi, 3 KPI PDP, _t-shirt sizing_, sketsa _lo-fi_ sebelum Figma, 2–3 putaran _usability test_, tinjauan Legal & Comms                                                                                          | **Video 8** (`chunbuns`)                                                  | Transkrip asli penuh                                                                      |
| Template _problem statement_ 5W + dampak bisnis, _grayscale wireframe_ sebelum high-fi, _social login_ & hindari password ekstrem, _Design QA_ (`creator → validator`), 4 metrik _Post-Launch_ (termasuk tiket/chat CS)                                                                    | **Video 9** (`Bikash Joshi`)                                              | Transkrip asli penuh                                                                      |

---

## 12. Pertanyaan Terbuka, Data Belum Tersedia & Asumsi

### A. Poin yang Memerlukan Data Tambahan (Tidak Dikarang)

1. **11 Tip Navigasi Video 2 (Gary Simon / `@DesignCourse`):** Transkrip dan daftar 11 poin individual belum tersedia di referensi — ditandai **[perlu data tambahan]**. Standar navigasi saat ini mengacu pada W3C WCAG 2.2 dan Video 3/6/7.
2. **Tip Tambahan Khusus Video YouTube Video 3:** Artikel Medium memuat 11 tip resmi, namun beberapa tip ekstra yang hanya ada di versi video YouTube belum tersedia transkripnya — ditandai **[perlu data tambahan]**.
3. **Bagian Audio Rusak Video 6 (`6:10–7:43` & `12:46–13:50`):** Dipulihkan sebatas yang dikonfirmasi kutipan _Fusion Taxes_; detail verbatim yang hilang tidak direka ulang.

### B. Keputusan Arsitektur & Asumsi yang Ditetapkan

1. **Single-Store UMKM vs Multi-Seller Marketplace:** Proyek **Ei's Simple Art** dipertahankan sebagai toko UMKM rumahan tunggal (1 Admin) sesuai `PRD.md` dan `DATABASE.md`. Pola profil pengrajin & onboarding penjual dari referensi diadaptasi ke `/tentang` dan checklist `/dashboard`. Jika di masa depan berkembang menjadi multi-penjual, perlu penambahan model `Toko` & relasi `tokoId`.
2. **Login Better Auth vs Guest Checkout & OTP WhatsApp:** Sesuai syarat wajib Tugas Besar (fitur user login & relasi `KeranjangItem.userId`), transaksi menggunakan **Better Auth (Email/Password + Google OAuth)** dengan _guest browsing_ penuh dan _returnTo_ cepat. _Guest Checkout_ tanpa akun dan _OTP WhatsApp_ (membutuhkan gateway WA berbayar) dicatat sebagai **opsi pengembangan pasca-Tubes**.
3. **Ulasan Bergambar & Rating:** Model `Ulasan` belum termasuk dalam 10 tabel v1 (`DATABASE.md`). Agar tidak melanggar etika anti-data-palsu (Video 1), blok ulasan bergambar **tidak dirender dengan data dummy** di v1 dan disiapkan untuk fase lanjutan bila tabel `Ulasan` ditambahkan.
4. **Swatch Foto Benang Asli vs Nama Warna:** Skema v1 menyimpan `pilihanWarna String[]`. Di v1, UI menampilkan _visual swatch_ warna benang terpetakan (`Krem`, `Terakota`, `Sage`, dll.) dengan label teks; dukungan URL foto potongan benang per varian dicatat sebagai peningkatan opsional berikutnya.
5. **Aset Foto Close-Up & _In Scale_ + Konfirmasi Final UMKM:** Foto tekstur close-up, foto skala/pemakaian, harga final 8 produk bertanda _Sementara_, dan persetujuan tertulis kebijakan Garansi Retur diasumsikan akan dilengkapi saat koordinasi lapangan dengan pemilik **Ei's Simple Art** (Andriansyah).

```

```
