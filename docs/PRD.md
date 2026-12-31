# Product Requirements Document (PRD) — Ei's Simple Art

Dokumen ini menjadi acuan tunggal (_single source of truth_) bagi seluruh anggota tim **Korban Titik Koma** dan asisten AI dalam membangun aplikasi web full-stack **Ei's Simple Art** sesuai _Spesifikasi Tugas Besar Praktikum Web 2026/2027_. Seluruh aturan antarmuka dan skema tabel pada dokumen ini selaras dengan `docs/DESIGN.md` dan `docs/DATABASE.md`.

---

## 1. Identitas Proyek & Profil UMKM

- **Nama Aplikasi:** Ei's Simple Art
- **Nama Tim:** Korban Titik Koma
- **Repository GitHub:** `pw2026-eis-simple-art`
- **URL Live Vercel:** https://pw2026-eis-simple-art.vercel.app/
- **Mentor:** _Kang Biagi_
- **Tech Stack Wajib:**
  - **Framework:** Next.js 16 (App Router, **JavaScript**, direktori `src/`, import alias `@/*`, versi patch terbaru)
  - **Styling & UI:** Tailwind CSS + `shadcn/ui` (tema kustom non-TypeScript) + `lucide-react` + font `Plus Jakarta Sans` (`next/font/google`, palet terkalibrasi WCAG 2.2 AA di `docs/DESIGN.md`)
  - **Database & Storage:** PostgreSQL di Supabase + **Prisma 7** (`@prisma/adapter-pg`) + Supabase Storage
  - **Autentikasi:** Better Auth (Email/Password + Google OAuth)
  - **Deployment:** Vercel (Preview pada branch `dev`/PR, Production pada branch `main`)
- **Klien UMKM Nyata:** **Ei's Simple Art** — usaha rumahan kerajinan tangan (_handmade craft_) di Kabupaten Kuningan, Jawa Barat (_dilarang menggunakan istilah "Studio"_).
- **Tujuan & Masalah yang Diselesaikan:** Menggantikan proses katalog dan pemesanan manual lewat chat satu per satu menjadi platform e-commerce terstruktur agar pembeli mudah memeriksa stok, variasi warna, spesifikasi rajutan, harga, dan status pengiriman, sementara pemilik UMKM mudah mengelola produk, stok, kategori, dan rekap pesanan.

### Info Lokasi Usaha & Kebijakan UMKM (Halaman `/tentang`)

- **Alamat Usaha (Rumahan):** Dusun Cimuda No.12, RT.1/RW.4, Desa Mekarjaya, Kec. Ciawigebang, Kab. Kuningan, Jawa Barat 45591.
- **Jam Operasional:** Setiap hari kerja 09.00–17.00 WIB (usaha rumahan dengan jadwal fleksibel; konfirmasi via WhatsApp sebelum berkunjung, tutup malam hari).
- **WhatsApp Resmi UMKM (Jasa Jahit/Permak & Diskusi Custom Order):** `0882-7088-3456` (`https://wa.me/6288270883456`).
- **Kebijakan Garansi Retur Barang Cacat _[Draft Patokan — Konfirmasi UMKM]_:**
  1. Klaim berlaku maksimal **3×24 jam** sejak paket berstatus diterima menurut sistem kurir.
  2. Pembeli wajib melampirkan **video _unboxing_ utuh tanpa jeda/edit** sejak paket masih tersegel.
  3. Berlaku khusus untuk cacat produksi (rajutan terlepas, komponen kurang) atau salah kirim varian/jumlah; tidak berlaku untuk kerusakan pemakaian atau perubahan selera pada pesanan _custom_.
  4. Solusi berupa perbaikan, penggantian barang baru, atau _refund_; ongkos kirim retur ditanggung Ei's Simple Art jika kesalahan berasal dari pihak penjual.

---

## 2. Ruang Lingkup 3 Lini Usaha & Target Pembeli

### 3 Lini Usaha Aktif

1. **Produk Rajut Jadi (E-Commerce):** Boneka amigurumi, tas rajut, dompet rajut, aksesoris/gantungan kunci. Flag `isHandmade = true` dan `bisaCustom = true/false`.
   - **Aturan Tampilan (Opsi 1):** Kartu produk di Beranda & Katalog **tidak** menampilkan badge _"100% Handmade"_ agar tetap bersih dan hanya menampilkan badge pembeda (**"Bisa Custom"** jika `bisaCustom = true`, **"PO X hari"** jika `estimasiHariPo` terisi, atau **"Sisa X"** secara jujur jika stok `1–3`). Di halaman `/produk/[slug]`, keterangan halus _"Dibuat 100% handmade di Ciawigebang, Kuningan"_ tampil otomatis jika `isHandmade = true`, disertai galeri foto tekstur/skala, detail bahan benang, ukuran, dan cara perawatan. Flag `isHandmade` di database tetap digunakan untuk filter katalog dan konteks generator deskripsi AI Gemini.
2. **Alat & Bahan Merajut (E-Commerce):** Benang rajut t-shirt, jarum hakpen, kain furing, peniti penanda. Flag `isHandmade = false` dan `bisaCustom = false`.
   - **Aturan Keras:** Keterangan _handmade_, badge _"Bisa Custom"_, input catatan custom, dan tombol diskusi custom via WhatsApp **dilarang tampil** di UI serta ditolak/dikosongkan di server untuk kategori ini.
3. **Jasa Jahit & Permak (Halaman Info Non-Checkout):** Desain pakaian, permak, dan jahit baru di rumah produksi (Ciawigebang, Kuningan). Ditampilkan khusus pada halaman `/tentang` beserta tombol konsultasi langsung ke WhatsApp.

### Aturan Stok, Pre-Order & Custom Order

- **`stok`** = jumlah ready atau slot pengerjaan yang masih sanggup diterima perajin. **`estimasiHariPo`** = lama pengerjaan (badge "PO X hari").
- **Custom ringan** (`bisaCustom = true`, `stok > 0`, harga tetap): pilih warna, isi `catatanCustom` (maks. 200 karakter), lalu checkout di web. Tombol WA hanya untuk konsultasi.
- **`stok = 0`:** tidak bisa dimasukkan keranjang atau di-checkout. Jika `bisaCustom = true`, tampilkan tombol "Tanya Slot via WhatsApp"; jika `false`, tampilkan "Stok sedang habis".
- **Custom khusus** (ukuran/karakter/harga beda): sepakati di WhatsApp, lalu admin membuat produk khusus (`stok = 1`, harga sesuai kesepakatan) dan mengirim tautannya. Pembeli tetap checkout dan bayar lewat Midtrans; produksi dimulai setelah `LUNAS`.
- **Membuka slot produk katalog:** admin menaikkan `stok` dari 0 ke 1, lalu mengirim tautan produk.
- **Batasan v1:** produk khusus dan slot yang dibuka tetap terlihat di katalog dan bisa dibeli orang lain. Nama produk **dilarang** memuat nama/nomor HP pembeli (pakai kode, mis. "Custom Order - Boneka Karakter (CO-014)"). Setelah lunas, admin menonaktifkan produk khusus (`isAktif = false`).

### 5 Kategori Storefront

`Boneka` · `Tas` · `Dompet` · `Aksesoris` · `Alat & Bahan`

### Target Pembeli (Multi-Persona)

- **Pelajar & Mahasiswa:** Mencari produk lucu dan terjangkau (gantungan kunci Rp5.000–Rp15.000).
- **Dewasa Muda (23–35 tahun):** Mencari kado personal/_custom_ (boneka amigurumi, dompet rajut).
- **Ibu Rumah Tangga:** Fokus pada kualitas rajutan, ketahanan, dan dekorasi rumah; sebagian kurang akrab aplikasi rumit sehingga butuh tombol jelas & opsi WhatsApp.
- **Penghobi Rajut:** Membeli alat & bahan (benang t-shirt, jarum hakpen, kain furing, peniti penanda).
- **Warga Lokal Kuningan:** Mencari informasi jasa jahit & permak pakaian di sekitar Ciawigebang, Kuningan.

---

## 3. Peta Halaman & Kepemilikan Frontend (`src/app/` & `src/components/`)

Semua halaman wajib memakai **Server Component sebagai default** (`'use client'` hanya pada komponen interaktif), mengikuti token & standar WCAG 2.2 AA di `docs/DESIGN.md`, memiliki `metadata` (`title` & `description`), serta menangani kondisi _loading_, _error_, dan _empty state_.

> **Pondasi UI Bersama (`Reiza`):** `src/app/globals.css` (palet warna terkalibrasi WCAG 2.2 AA & design tokens), `src/app/layout.js` (font `Plus Jakarta Sans` & root metadata), dan komponen dasar `src/components/ui/` (`shadcn/ui`).

### A. Halaman Publik (Storefront)

| Route (`src/app/`)                         | Pemilik         | Fungsi Utama        | Komponen / Fitur Frontend Wajib                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| :----------------------------------------- | :-------------- | :------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/` (`page.js`)                            | **Andriansyah** | Beranda             | Navbar desktop aktif, **Bottom Navigation Mobile** (maks. 5 tab, target sentuh `>= 44×44 px`, tampil di halaman publik utama dan disembunyikan di `/produk/[slug]`, `/keranjang`, `/checkout`, `/masuk`, `/dashboard/*`), Footer, Hero section (tanpa _login wall_), 5 kategori cepat (ikon `lucide-react` ringan), grid produk unggulan (teks terpisah di bawah foto), banner cerita usaha                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `/katalog` (`katalog/page.js`)             | **Andriansyah** | Daftar Produk       | Live search + _custom search suggestions_ (`GET /api/produk/suggestions`, debounce `250–300ms`), baris kontrol berisi jumlah hasil dinamis & **Layout Switch (Grid vs Compact List)**, **Filter 1 Bottom Sheet** mobile / sidebar desktop (kategori, rentang harga + preset cepat, _"Hanya Produk Handmade"_, _"Bisa Custom"_, _"Ready Stock"_, urut harga) + tombol footer dinamis (`Tampilkan X produk`) & Reset, _active filter chips_, _empty state_ dengan tombol jalan keluar                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `/produk/[slug]` (`produk/[slug]/page.js`) | **Andriansyah** | Detail Produk (PDP) | Breadcrumb & tombol kembali, **galeri multi-foto (Carousel + Zoom)** termasuk foto close-up tekstur & skala pemakaian (`galeriUrl`), keterangan halus _handmade_ (`isHandmade = true`), **status stok jujur** (`Tersedia`, `Stok terbatas: tinggal X pcs`, `Stok habis`; lihat Aturan Stok di Bagian 2), **visual swatch warna** (`>= 44×44 px`) + micro-copy, opsi custom (_progressive disclosure_) + tombol sekunder **`Tanya / Diskusi Custom via WhatsApp`** (khusus `bisaCustom = true`), stepper jumlah (`44×44 px`), sticky action bar mobile, **blok spesifikasi vertikal (dilarang _horizontal tabs_)**: Deskripsi, Bahan Benang, Ukuran, Estimasi PO, Cara Perawatan/Cuci, **teks statis informasi pengiriman** (_"Ongkir mulai Rp12.000 (Jawa Barat), dihitung otomatis sesuai provinsi tujuan saat checkout"_ — tanpa kalkulator ongkir di PDP), ringkasan Garansi Retur, kartu ringkas pembuat, produk terkait, `notFound()` jika slug tidak ada |
| `/tentang` (`tentang/page.js`)             | **Andriansyah** | Halaman Statis      | Cerita Ei's Simple Art & foto proses merajut, kartu **Jasa Jahit & Permak** + tombol WA, alamat lengkap Ciawigebang Kuningan + jam operasional + tautan peta (_omnichannel_ lokal), Garansi Retur                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `not-found.js`                             | **Andriansyah** | Halaman 404 Custom  | Tampilan ramah bertema rajutan + tombol kembali ke Beranda / Katalog                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

### B. Autentikasi & Halaman User (`USER` Login)

| Route (`src/app/`)                 | Pemilik                                                                            | Fungsi Utama & Komponen Frontend Wajib                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| :--------------------------------- | :--------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/masuk` (`masuk/page.js`)         | **Reiza**                                                                          | Kartu Login & Register (tab switcher) mendukung `?returnTo=<path>` agar _guest browsing_ otomatis kembali ke produk/keranjang setelah login; input Email/Password (aturan min. 8 karakter + **indikator validasi _real-time_** saat mengetik); dan tombol **Google OAuth** berlatar putih (`#FFFFFF`, border `#8C8275`)                                                                                                                                                                                                          |
| `/profil` (`profil/page.js`)       | **Reiza**                                                                          | Form edit nama & nomor HP user untuk _auto-fill_ checkout, unggah/hapus foto profil (`/api/profil/foto`), + status tersimpan                                                                                                                                                                                                                                                                                                                                                                                                     |
| `/keranjang` (`keranjang/page.js`) | **Dion**                                                                           | Header fokus tanpa logo/search/navbar/bottom nav/footer, Stepper 4 langkah posisi 1 (`Keranjang`), bar `Pilih Semua` & `Hapus Terpilih`, daftar item (checkbox `44×44 px`, foto, tombol hapus kanan atas dengan konfirmasi, badge warna & `PO`, catatan custom khusus `bisaCustom`, subtotal kiri berseberangan stepper jumlah `44×44 px` di kanan), ringkasan subtotal _sticky_ desktop & _sticky bottom bar_ mobile berbasis item terpilih, meneruskan `?items=id1,id2` ke `/checkout`, _empty state_ dengan tombol ke Katalog |
| `/checkout` (`checkout/page.js`)   | **Dion** _(memanggil `getProvinsi()` dari `src/lib/wilayah.js` milik Andriansyah)_ | Stepper 4 langkah posisi 2 (`Pengiriman`) & 3 (`Pembayaran`), membaca item terpilih via `?items=id1,id2`, form alamat pengiriman (auto-fill nama/HP profil, dropdown Provinsi dari Server Component + Kota di Client Component), ringkasan item & kalkulasi transparan `TarifOngkir` (`GET /api/ongkir`) + estimasi hari tiba, pemicu popup **Midtrans Snap**                                                                                                                                                                    |
| `/pesanan` (`pesanan/page.js`)     | **Dion**                                                                           | Stepper 4 langkah posisi 4 (`Selesai`), riwayat & badge status pesanan user (warna seragam dengan admin untuk 7 status pesanan), **Visual Progress Stepper 4 Tahap** (`Dibayar -> Dikemas -> Dikirim -> Selesai`), tombol **"Lanjutkan Pembayaran"** jika `MENUNGGU_PEMBAYARAN`, info kurir & nomor resi + tombol **Salin Resi** (`44×44 px`), tombol **"Pesanan Diterima"** (`SELESAI` dengan dialog konfirmasi), dan tautan bantuan WA                                                                                         |

### C. Dashboard Admin (Khusus Role `ADMIN`)

Akses wajib dicek di **server** (bukan hanya menyembunyikan menu); pengunjung belum login diarahkan ke `/masuk`, role `USER` diarahkan ke `/`. Seluruh halaman memakai gaya _flat surface_ (`#F7F7F5`, tanpa tekstur) dan tabel responsif (kolom pertama & aksi sticky desktop + card mobile).

| Route (`src/app/`)                 | Pemilik   | Fungsi Utama & Komponen Frontend Wajib                                                                                                                                                                                                                                                                                                                                                              |
| :--------------------------------- | :-------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/dashboard` (`dashboard/page.js`) | **Teguh** | Layout sidebar/topbar Admin, **Checklist Onboarding Admin 6 Langkah (Persisten)** dengan _progress bar_ (Akun Aktif, Cek Info Usaha/WA, Atur Kategori, Unggah Produk Pertama, Cek Tarif Ongkir, Bagikan Tautan Toko; bisa dilipat setelah 100%), 4 kartu KPI, dan tabel/list pesanan terbaru                                                                                                        |
| `/dashboard/produk`                | **Teguh** | Tabel responsif **CRUD Produk & Stok** (menampilkan produk aktif maupun non-aktif via `?semua=true`), modal tambah/edit produk (termasuk input opsional foto galeri `galeriUrl`/`galeriPath`, `bahanBenang`, `ukuran`, `caraPerawatan`), komponen upload foto (`POST /api/upload`), tombol **Buat Deskripsi Otomatis (AI Gemini)**, pencarian, filter kategori, pagination, dialog konfirmasi hapus |
| `/dashboard/kategori`              | **Teguh** | Tabel responsif **CRUD Kategori**, modal tambah/edit kategori, pencarian, pagination, dialog konfirmasi hapus                                                                                                                                                                                                                                                                                       |
| `/dashboard/pesanan`               | **Teguh** | Tabel responsif pesanan masuk (filter 7 status), pencarian, pagination, panel/modal detail warna & catatan custom pembeli, form ubah status (`MENUNGGU_PEMBAYARAN -> DIBATALKAN` dengan konfirmasi, `LUNAS -> DIKEMAS`, `DIKEMAS -> DIKIRIM` + input kurir & nomor resi, `DIKIRIM -> SELESAI`)                                                                                                      |

#### Definisi 4 KPI Dashboard (`/dashboard` & `GET /api/dashboard/ringkasan`)

| KPI                                    | Rumus / Kriteria Query Database                                                       | Catatan Bisnis                                                                                                                           |
| :------------------------------------- | :------------------------------------------------------------------------------------ | :--------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Total Produk Aktif**              | `COUNT(Produk)` dengan `isAktif = true`                                               | Menghitung produk yang sedang tayang di storefront                                                                                       |
| **2. Total Kategori**                  | `COUNT(Kategori)`                                                                     | Menghitung seluruh kategori produk di toko                                                                                               |
| **3. Pesanan Perlu Diproses**          | `COUNT(Pesanan)` dengan `status IN ('LUNAS', 'DIKEMAS')`                              | Memfokuskan admin pada pesanan yang sudah dibayar dan menunggu pengemasan/pengiriman                                                     |
| **4. Total Pendapatan (Omzet Produk)** | `SUM(Pesanan.subtotal)` dengan `status IN ('LUNAS', 'DIKEMAS', 'DIKIRIM', 'SELESAI')` | Mengukur omzet bersih penjualan produk (tidak termasuk ongkos kirim dan mengecualikan `MENUNGGU_PEMBAYARAN`, `DIBATALKAN`, `KADALUARSA`) |

---

## 4. Kontrak Struktur Data & Format API (WAJIB DIPATUHI AI & TIM)

Nama properti JSON berikut harus dipakai **persis sama** di database (Prisma), Route Handlers, dan props/state komponen React agar tidak terjadi ketidaksinkronan antar anggota.

### A. Format Standar Response JSON

**Sukses tunggal / mutasi (`200` / `201`):**

    {
      "data": { ... },
      "message": "Produk berhasil ditambahkan"
    }

**Sukses daftar dengan pagination (`200`):**

    {
      "data": [ ... ],
      "meta": {
        "total": 12,
        "page": 1,
        "limit": 10,
        "totalPages": 2
      }
    }

**Gagal / Validasi / Akses ditolak (`400`, `401`, `403`, `404`, `500`):**

    {
      "error": "Pesan error singkat yang mudah dipahami",
      "details": {
        "harga": "Harga harus berupa angka lebih dari 0"
      }
    }

### B. Contoh Bentuk Objek Utama

**1. Objek `Produk`**

    {
      "id": "cm4xabc123",
      "kategoriId": "cm4xkat001",
      "nama": "Boneka Kelinci Amigurumi",
      "slug": "boneka-kelinci-amigurumi",
      "deskripsi": "Boneka kelinci rajut handmade dari benang milk cotton lembut.",
      "harga": 196000,
      "stok": 5,
      "gambarUrl": "https://<project>.supabase.co/storage/v1/object/public/produk/kelinci.webp",
      "gambarPath": "1734567890-kelinci.webp",
      "galeriUrl": [
        "https://<project>.supabase.co/storage/v1/object/public/produk/kelinci-closeup.webp",
        "https://<project>.supabase.co/storage/v1/object/public/produk/kelinci-skala.webp"
      ],
      "galeriPath": [
        "1734567891-kelinci-closeup.webp",
        "1734567892-kelinci-skala.webp"
      ],
      "isHandmade": true,
      "bisaCustom": true,
      "pilihanWarna": ["Krem", "Terakota", "Sage"],
      "estimasiHariPo": 5,
      "bahanBenang": "Milk Cotton 5-ply",
      "ukuran": "Tinggi ±22 cm",
      "caraPerawatan": "Cuci tangan dengan air dingin dan sabun lembut, jangan diperas kuat, jemur mendatar.",
      "isAktif": true,
      "kategori": {
        "id": "cm4xkat001",
        "nama": "Boneka",
        "slug": "boneka"
      }
    }

**2. Objek `Kategori`**

    {
      "id": "cm4xkat001",
      "nama": "Boneka",
      "slug": "boneka",
      "deskripsi": "Koleksi boneka amigurumi rajutan tangan.",
      "urutan": 1,
      "_count": { "produk": 2 }
    }

**3. Objek `KeranjangItem`**

    {
      "id": "cm4xkrj001",
      "userId": "usr_001",
      "produkId": "cm4xabc123",
      "jumlah": 1,
      "pilihanWarna": "Krem",
      "catatanCustom": "Tambah pita warna sage"
    }

**4. Objek `Pesanan` (Ringkas)**

    {
      "id": "cm4xpsn001",
      "kodePesanan": "ESA-20261219-001",
      "namaPenerima": "Siti Rahma",
      "noHpPenerima": "081234567890",
      "kodeProvinsi": "32",
      "provinsi": "JAWA BARAT",
      "kodeKota": "3208",
      "kota": "KABUPATEN KUNINGAN",
      "alamatLengkap": "Dusun Cimuda No.12, Kec. Ciawigebang",
      "subtotal": 196000,
      "ongkosKirim": 12000,
      "totalBayar": 208000,
      "status": "MENUNGGU_PEMBAYARAN",
      "snapToken": "midtrans-snap-token",
      "kurir": null,
      "nomorResi": null
    }

### C. Definisi & Alur Transisi 7 Status Pesanan (`StatusPesanan`)

Seluruh badge warna status mengacu pada tabel warna WCAG 2.2 AA di `docs/DESIGN.md` Bagian 3A.

| Status                    | Pemicu / Aktor                                                                | Transisi Valid & Efek Sistem                                                                                                                                                                                                                                                     |
| :------------------------ | :---------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`MENUNGGU_PEMBAYARAN`** | Sistem (`POST /api/pesanan`)                                                  | Status awal saat pesanan dibuat. Stok di-reserve secara atomik (`stokDikurangi = true`). Pembeli dapat klik _"Lanjutkan Pembayaran"_.                                                                                                                                            |
| **`LUNAS`**               | Midtrans (`settlement`, atau `capture` dengan `fraud_status = accept`)        | Hanya dari `MENUNGGU_PEMBAYARAN`, lewat webhook atau pengecekan status oleh server (**dilarang diubah manual oleh admin**). Email konfirmasi Resend terkirim.                                                                                                                    |
| **`DIKEMAS`**             | Admin (`PATCH /api/pesanan/[id]`)                                             | Transisi valid: `LUNAS -> DIKEMAS`. Admin mulai mengemas/mengerjakan pesanan (termasuk detail custom). Email Resend terkirim.                                                                                                                                                    |
| **`DIKIRIM`**             | Admin (`PATCH /api/pesanan/[id]`)                                             | Transisi valid: `DIKEMAS -> DIKIRIM`. Admin **wajib** mengisi `kurir` dan `nomorResi`. Email Resend berisi kurir & resi terkirim.                                                                                                                                                |
| **`SELESAI`**             | Pembeli / Admin (`PATCH /api/pesanan/[id]`)                                   | Transisi valid: `DIKIRIM -> SELESAI`. Pembeli mengonfirmasi lewat tombol _"Pesanan Diterima"_ (atau diselesaikan admin).                                                                                                                                                         |
| **`DIBATALKAN`**          | Webhook Midtrans (`cancel`/`deny`) **atau** Admin (`PATCH /api/pesanan/[id]`) | Transisi valid untuk Admin: **khusus dari `MENUNGGU_PEMBAYARAN -> DIBATALKAN`** (dilarang membatalkan pesanan `LUNAS` karena tidak ada alur refund otomatis di v1). Jika `stokDikurangi === true`, sistem mengembalikan stok secara atomik dan menandai `stokDikurangi = false`. |
| **`KADALUARSA`**          | Webhook Midtrans (`expire`) atau pengecekan server setelah 24 jam             | Hanya dari `MENUNGGU_PEMBAYARAN`. Jika `stokDikurangi === true`, stok dikembalikan sekali saja dan `stokDikurangi = false`.                                                                                                                                                      |

---

## 5. Kontrak REST API (`src/app/api/`)

Semua endpoint wajib memvalidasi input di server, mengecek session & role di server (`401` belum login, `403` bukan admin/bukan pemilik), mengembalikan kode status HTTP tepat (`200`, `201`, `400`, `401`, `403`, `404`), dan diuji di **Postman** (skenario sukses & gagal) lalu diekspor ke folder `docs/`.

### A. Daftar Endpoint Utama

| Endpoint (`src/app/api/`)  | Method                   | Akses                                    | Fungsi & Ketentuan                                                                                                                                                                                                                                                                                             |
| :------------------------- | :----------------------- | :--------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/api/auth/[...all]`       | `GET`, `POST`            | Publik                                   | Handler resmi Better Auth (register, login, logout, Google OAuth)                                                                                                                                                                                                                                              |
| `/api/profil`              | `GET`, `PATCH`           | User Login                               | Ambil & perbarui `name` dan `phone` milik user yang sedang login                                                                                                                                                                                                                                               |
| `/api/profil/foto`         | `POST`, `DELETE`         | User Login                               | Unggah (`multipart/form-data`, field `file`; JPG/PNG/WebP, maks. 2 MB) atau hapus foto profil di bucket publik `avatar`, simpan ke `User.image`. Foto lama dihapus hanya jika path-nya diawali `userId` pemilik                                                                                                |
| `/api/upload`              | `POST`                   | **Admin Only**                           | Terima `multipart/form-data` (`file`), validasi tipe (`image/jpeg`, `image/png`, `image/webp`) & ukuran maks **2 MB**, unggah ke Supabase Storage bucket `produk` (dipakai untuk foto utama maupun foto galeri), balas `201` berisi `{ data: { gambarUrl, gambarPath } }`                                      |
| `/api/produk`              | `GET`, `POST`            | Publik (`GET`), Admin (`POST`)           | Daftar produk terfilter + `meta.total` (lihat Tabel 5B; default publik hanya `isAktif = true`, `?semua=true` khusus `ADMIN`) & tambah produk baru (`201`; paksa `isHandmade = false` & `bisaCustom = false` jika kategori `alat-dan-bahan`; validasi `galeriUrl.length === galeriPath.length`)                 |
| `/api/produk/suggestions`  | `GET`                    | Publik                                   | Autocomplete _Custom Live Search Suggestions_ (`?cari=...`, hanya produk `isAktif = true`): kembalikan grup **Kategori** cocok + maks. 5 **Produk** (`id`, `nama`, `slug`, `harga`, `gambarUrl`)                                                                                                               |
| `/api/produk/[id]`         | `GET`, `PATCH`, `DELETE` | Publik (`GET`), Admin (`PATCH`/`DELETE`) | Detail produk (`404` jika tidak ada), ubah produk (hapus file lama `gambarPath` dan selisih `galeriPath` yang dibuang di Supabase Storage), hapus produk + auto-delete `gambarPath` & seluruh `galeriPath` valid di Supabase Storage                                                                           |
| `/api/kategori`            | `GET`, `POST`            | Publik (`GET`), Admin (`POST`)           | Daftar kategori (dukung `?cari=`, `?page=`, `?limit=`, urut `urutan`) & tambah kategori (`201`, slug unik)                                                                                                                                                                                                     |
| `/api/kategori/[id]`       | `GET`, `PATCH`, `DELETE` | Publik (`GET`), Admin (`PATCH`/`DELETE`) | Detail, ubah, hapus kategori (tolak `400` jika masih memiliki produk terkait)                                                                                                                                                                                                                                  |
| `/api/keranjang`           | `GET`, `POST`, `DELETE`  | User Login                               | Ambil seluruh item keranjang milik user aktif (termasuk `estimasiHariPo` produk) / tambah atau gabung item (validasi stok lintas varian; paksa `catatanCustom = ""` jika `produk.bisaCustom === false`) / _bulk delete_ `{ ids }` (maks. 100 item, cek kepemilikan `403`, balas `deletedCount` & `deletedIds`) |
| `/api/keranjang/[id]`      | `PATCH`, `DELETE`        | Pemilik (`USER`/`ADMIN`)                 | Ubah `jumlah` item keranjang (validasi stok & kepemilikan `userId`) / hapus item keranjang (`403` jika bukan milik user aktif, `404` jika tidak ditemukan)                                                                                                                                                     |
| `/api/ongkir`              | `GET`                    | Publik                                   | Hitung `tarifFlat` & `estimasiHari` dari tabel `TarifOngkir` berdasarkan `?kodeProvinsi=...` (otomatis _fallback_ ke baris kode `"DEFAULT"` jika provinsi belum terdaftar)                                                                                                                                     |
| `/api/pesanan`             | `GET`, `POST`            | User Login / Admin                       | Daftar pesanan (`USER` hanya miliknya, `ADMIN` semua) dengan `?cari=` (kode pesanan/nama penerima), `?status=`, `?page=`, `?limit=` + `meta`; buat pesanan (`201`) + kalkulasi `TarifOngkir` + reserve stok atomik + buat `snapToken` Midtrans (kedaluwarsa 24 jam)                                            |
| `/api/pesanan/[id]`        | `GET`, `PATCH`           | Pemilik / Admin                          | Detail pesanan & update status sesuai transisi valid Tabel 4C (`DIBATALKAN` oleh Admin khusus dari `MENUNGGU_PEMBAYARAN` disertai restock atomik; `DIKEMAS`; `DIKIRIM` wajib isi `kurir` & `nomorResi`; `SELESAI`) + kirim email Resend                                                                        |
| `/api/webhooks/midtrans`   | `POST`                   | Server Midtrans (Signature Key)          | Verifikasi `SHA512`, set `LUNAS` / `KADALUARSA` / `DIBATALKAN`, restock otomatis jika batal/kedaluwarsa, kirim email Resend (_idempotent_)                                                                                                                                                                     |
| `/api/ai/deskripsi`        | `POST`                   | **Admin Only**                           | Panggil **Gemini API** (`@google/genai`) di server untuk membuat draf deskripsi produk sesuai `nama`, `kategori`, `isHandmade`, `bisaCustom`, `pilihanWarna`, serta `bahanBenang` & `ukuran` (bila diisi)                                                                                                      |
| `/api/dashboard/ringkasan` | `GET`                    | **Admin Only**                           | Mengembalikan 4 angka KPI dashboard (Bagian 3C), daftar pesanan terbaru, serta status progres **Checklist Onboarding Admin 6 Langkah**                                                                                                                                                                         |

### B. Tabel Parameter Query `GET /api/produk`

Seluruh parameter bersifat opsional dan dapat dikombinasikan. Secara default, `GET /api/produk` hanya mengembalikan produk dengan `isAktif = true`. Respons selalu menyertakan `meta.total` agar tombol dinamis **`"Tampilkan X produk"`** di Filter Bottom Sheet akurat.

| Parameter    | Tipe      | Contoh             | Fungsi Filter / Urutan                                                                                                                                            |
| :----------- | :-------- | :----------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cari`       | `string`  | `?cari=kelinci`    | Pencarian _case-insensitive_ pada `nama` dan `deskripsi` produk                                                                                                   |
| `kategori`   | `string`  | `?kategori=boneka` | Filter berdasarkan `slug` kategori                                                                                                                                |
| `handmade`   | `boolean` | `?handmade=true`   | Filter produk berdasarkan flag `isHandmade` (`true` atau `false`)                                                                                                 |
| `bisaCustom` | `boolean` | `?bisaCustom=true` | Filter khusus produk yang menerima pesanan custom (`bisaCustom = true`)                                                                                           |
| `readyStock` | `boolean` | `?readyStock=true` | Filter produk yang siap kirim (`stok > 0`)                                                                                                                        |
| `minHarga`   | `integer` | `?minHarga=25000`  | Batas bawah harga produk dalam Rupiah (`harga >= minHarga`)                                                                                                       |
| `maxHarga`   | `integer` | `?maxHarga=100000` | Batas atas harga produk dalam Rupiah (`harga <= maxHarga`)                                                                                                        |
| `semua`      | `boolean` | `?semua=true`      | **Khusus `ADMIN`** (dicek dari sesi server): sertakan juga produk dengan `isAktif = false` untuk tabel `/dashboard/produk`; diabaikan bagi pengunjung/role `USER` |
| `sort`       | `enum`    | `?sort=harga_asc`  | Urutan hasil: `terbaru` (default, `createdAt desc`), `harga_asc`, atau `harga_desc`                                                                               |
| `page`       | `integer` | `?page=1`          | Nomor halaman pagination (default `1`)                                                                                                                            |
| `limit`      | `integer` | `?limit=12`        | Jumlah produk per halaman (default `12` di katalog, `10` di tabel admin)                                                                                          |

---

## 6. Aturan Bisnis Kritis & Integritas Data

1. **Integritas Lini Alat & Bahan:** Server wajib memaksa `isHandmade = false` dan `bisaCustom = false` pada `POST`/`PATCH /api/produk` ketika produk berada di kategori `alat-dan-bahan`, serta memaksa `catatanCustom = ""` pada `POST /api/keranjang` apabila `produk.bisaCustom === false`.
2. **Atomic Stock Reserve (`POST /api/pesanan`):** Seluruh proses validasi stok, pengurangan `Produk.stok`, pembuatan `Pesanan` (`stokDikurangi = true`) dan `DetailPesanan` (menyimpan `*Snapshot` nama, harga, gambar, warna, catatan), serta pengosongan `KeranjangItem` wajib berjalan dalam satu **`prisma.$transaction`**. Jika satu item saja stoknya tidak mencukupi, seluruh transaksi dibatalkan (`400 Bad Request`).
3. **Webhook Midtrans Idempotent & Auto-Restock (`POST /api/webhooks/midtrans` & Pembatalan Admin):**
   - **Batas bayar 24 jam** (parameter `expiry` Snap). Snap tidak mengirim webhook jika halaman kedaluwarsa sebelum metode bayar dipilih, jadi server mengecek pesanan `MENUNGGU_PEMBAYARAN` yang lewat batas (saat `GET`/`POST /api/pesanan`): `settlement` -> `LUNAS`; `expire` atau transaksi tidak ditemukan -> `KADALUARSA` + restock.
   - **Status tidak boleh mundur:** webhook hanya mengubah pesanan berstatus `MENUNGGU_PEMBAYARAN`; selain itu balas `200` tanpa perubahan.
   - **Pembatalan admin:** expire dulu transaksinya di Midtrans. Jika ternyata sudah `settlement`, tolak pembatalan (`400`). Jika pembayaran masuk setelah `DIBATALKAN`/`KADALUARSA`, status tetap, catat di log, dan admin mengembalikan dana secara manual.
   - Webhook wajib memverifikasi `SHA512(order_id + status_code + gross_amount + MIDTRANS_SERVER_KEY)`. Jika status Midtrans `settlement`/`capture`, ubah ke `LUNAS` (hanya jika masih `MENUNGGU_PEMBAYARAN`) dan kirim notifikasi email Resend.
   - Jika webhook menerima `expire`/`cancel`/`deny`, **atau** Admin membatalkan pesanan dari `MENUNGGU_PEMBAYARAN -> DIBATALKAN` lewat `PATCH /api/pesanan/[id]`, dan `stokDikurangi === true`, sistem wajib mengembalikan stok seluruh item secara atomik (`$transaction`) dan menandai `stokDikurangi = false`.
4. **Proteksi Foto Utama & Galeri + Histori Nota:**
   - `galeriUrl` dan `galeriPath` wajib memiliki panjang array yang sama (divalidasi di server).
   - Mengubah `gambarPath`, menghapus item dari `galeriPath`, atau menghapus produk wajib menghapus seluruh objek fisik terkait di Supabase Storage (melewati string kosong atau URL seed non-Supabase) agar tidak meninggalkan _orphan file_.
   - Penghapusan produk tetap menjaga histori transaksi di `DetailPesanan` melalui `produkId` nullable (`onDelete: SetNull`) dan kolom snapshot.
5. **Proteksi Penghapusan Kategori:** `DELETE /api/kategori/[id]` wajib memeriksa jumlah produk terkait dan menolak dengan `400 Bad Request` apabila kategori masih digunakan minimal 1 produk.
6. **Kejujuran Data (Anti _Dark Pattern_):** Dilarang menampilkan stok terbatas palsu, _countdown_ urgensi palsu, atau angka rating/ulasan/terjual rekayasa di seluruh halaman.

---

## 7. Integrasi 5 Layanan Pihak Ketiga

| Layanan                       | Tujuan                                   | Aturan Teknis Kritis                                                                                                                                                                                                                                                                    |
| :---------------------------- | :--------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Google OAuth**              | Login cepat via akun Google              | Via Better Auth social provider; tombol UI wajib berlatar putih (`#FFFFFF`, border `#8C8275`)                                                                                                                                                                                           |
| **API Wilayah Indonesia**     | Dropdown Provinsi & Kota di Checkout     | Fungsi server `getProvinsi()` ditempatkan terpisah di **`src/lib/wilayah.js`** (pemilik: Andriansyah, selesai di Fase 1) lalu dipanggil di **Server Component** `/checkout` (lengkap dengan `loading.js` & `error.js`), dan dikirim sebagai props ke Client Component untuk memuat Kota |
| **Midtrans (Snap + Webhook)** | Pembayaran sandbox otomatis              | Popup Snap di client; status `LUNAS` **wajib** berasal dari Midtrans (webhook terverifikasi atau Get Status di server), bukan ubah manual admin                                                                                                                                         |
| **Resend**                    | Email notifikasi status pesanan          | Terkirim otomatis saat `LUNAS`, `DIKEMAS`, dan `DIKIRIM` (beserta kurir & nomor resi); dibungkus `try/catch` _non-blocking_. Tanpa domain sendiri: pengirim `onboarding@resend.dev`, hanya sampai ke email pemilik akun Resend (dipakai sebagai akun pembeli saat demo)                 |
| **Gemini API**                | Generator deskripsi produk di form Admin | Menggunakan `@google/genai` di `POST /api/ai/deskripsi`; `GEMINI_API_KEY` hanya di server (`.env` / Vercel), tidak pernah diekspos ke client                                                                                                                                            |

---

## 8. Persyaratan Non-Fungsional, Aksesibilitas & Keamanan

### A. Aksesibilitas & Kualitas UI (WCAG 2.2 AA — Rujuk `docs/DESIGN.md`)

- **Kontras Warna Terkalibrasi:** Teks normal wajib memiliki kontras `>= 4,5:1` (terakota aksi `#A84E32`, sage `#4A6855`, teks utama `#2D2A26`, teks sekunder `#5C564E`); komponen non-teks & garis batas kontrol wajib `>= 3:1` (`#8C8275`).
- **Ramah Jempol & Keyboard:** Target sentuh mobile minimal `44×44 px` (jarak antar target `>= 8px`), _focus ring_ keyboard jelas (`>= 2px`, `#A84E32`), dan seluruh pembeda status memakai minimal 2 penanda (warna + ikon/teks).
- **4 UI State Wajib:** Setiap segmen halaman utama wajib menyediakan `loading.js` (skeleton), `error.js` (pesan ramah Bahasa Indonesia + tombol `Coba Lagi`), _empty state_ dengan 1 tombol jalan keluar, serta `src/app/not-found.js`.

### B. Keamanan & Perlindungan Kredensial

- **Server-Side Auth & RBAC:** Setiap rute `/dashboard/*` dan seluruh Route Handler mutasi wajib memverifikasi sesi & peran (`USER`/`ADMIN`) serta kepemilikan resource (`userId`) di sisi server (`401` jika belum login, `403` jika tidak berwenang).
- **Validasi Input & Anti-Overposting:** Seluruh payload `POST`/`PATCH` divalidasi tipe, rentang angka, dan field yang diizinkan di server; klien tidak boleh menentukan `harga`, `ongkosKirim`, `totalBayar`, atau `status: "LUNAS"` secara langsung.
- **Isolasi Secret Key:** Variabel rahasia (`DATABASE_URL`, `DIRECT_URL`, `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_SECRET`, `MIDTRANS_SERVER_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `GEMINI_API_KEY`) hanya diakses di kode server, dilarang memakai prefix `NEXT_PUBLIC_`, dan `.env` wajib berada di `.gitignore` dengan `.env.example` lengkap di repository.

---

## 9. Pemetaan Fitur Wajib A–G (Spesifikasi Tugas Besar 2026/2027)

Seluruh poin **A–G** berikut adalah syarat mutlak penilaian tim (bobot 25%) dan prasyarat agar poin bonus fitur eksplorasi dihitung.

| Grup Wajib                     | Ketentuan Spesifikasi Tugas Besar                                                                                                                                                                                                                          | Implementasi Konkret di Ei's Simple Art                                                                                                                                                                                                                                                                                                                                            |
| :----------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. Halaman Publik**          | Min. 4 halaman (beranda, daftar, detail `[slug]`/`[id]`, 1 statis), live search + min. 1 filter, navbar & footer dengan menu aktif, `not-found.js` custom (termasuk ID/slug tidak ada), `metadata` tiap halaman, responsif HP & desktop                    | `/`, `/katalog` (live search + suggestions + Filter Bottom Sheet), `/produk/[slug]` (`notFound()`), `/tentang`, `src/app/not-found.js`, Navbar/Bottom Nav + Footer, `metadata` statis & dinamis                                                                                                                                                                                    |
| **B. Database**                | PostgreSQL Supabase + Prisma, min. 4 model buatan sendiri di luar Better Auth, min. 2 relasi (termasuk min. 1 _many-to-many_), perubahan via `prisma/migrations/` ikut di-commit, seed min. 10 data utama, ERD di `README.md`                              | 6 model bisnis (`Kategori`, `Produk`, `KeranjangItem`, `Pesanan`, `DetailPesanan`, `TarifOngkir`) + 4 model Better Auth; relasi _one-to-many_ (`Kategori -> Produk`, `User -> Pesanan`) & **2 relasi _many-to-many_** (`Pesanan <-> Produk` via `DetailPesanan` dan `User <-> Produk` via `KeranjangItem`); `prisma/seed.js` berisi 12 produk; ERD di `docs/erd.png` & `README.md` |
| **C. Dashboard & CRUD**        | Halaman ringkasan, CRUD lengkap min. 2 model berelasi dengan input select relasi, validasi server, pencarian & pagination tabel, konfirmasi hapus, min. 1 fitur khusus user login                                                                          | `/dashboard` (4 KPI + Checklist Onboarding), CRUD penuh `Produk` & `Kategori` (select kategori, validasi server, search, pagination, dialog konfirmasi hapus), serta fitur user login `/keranjang`, `/checkout`, `/pesanan`, `/profil`                                                                                                                                             |
| **D. REST API Sendiri**        | Min. 1 resource lengkap (`GET` daftar + detail, `POST`, `PATCH`/`PUT`, `DELETE`), `?cari=`, status HTTP tepat (`200`, `201`, `400`, `401`/`403`, `404`), proteksi auth di server, semua endpoint + skenario gagal diuji di Postman dan diekspor ke `docs/` | Resource CRUD lengkap: `/api/produk` dan `/api/kategori`. Endpoint pendukung: `/api/keranjang`, `/api/pesanan`, `/api/ongkir`, `/api/profil`, `/api/profil/foto`, `/api/upload`, `/api/ai/deskripsi`, `/api/dashboard/ringkasan`, `/api/webhooks/midtrans`; koleksi uji Postman (sukses & gagal) diekspor ke `docs/`                                                               |
| **E. API Publik**              | Min. 1 API publik di luar layanan login, di-fetch di Server Component lengkap dengan `loading.js` & `error.js`, API key (jika ada) hanya di env server                                                                                                     | **API Wilayah Indonesia** (`emsifa/api-wilayah-indonesia`) di-fetch di Server Component lewat `src/lib/wilayah.js` untuk halaman `/checkout` lengkap dengan `loading.js` & `error.js`                                                                                                                                                                                              |
| **F. Autentikasi & Otorisasi** | Register, login, logout dengan Better Auth (email/password), min. 2 role (`admin` & `user`), dashboard hanya untuk admin, cek session & role di server                                                                                                     | Better Auth di `/api/auth/[...all]` + UI `/masuk`, role `USER` & `ADMIN` di model `User`, proteksi server di layout `/dashboard/*` dan seluruh endpoint mutasi                                                                                                                                                                                                                     |
| **G. Deploy**                  | Deploy ke Vercel URL live publik, env variable di Vercel, koneksi via connection pooler Supabase, akun demo admin & user di `README.md`, `npm run build` & console bersih                                                                                  | Deploy otomatis Vercel (`dev` Preview, `main` Production) sejak Fase 0 menggunakan `DATABASE_URL` (pooler) & `DIRECT_URL`, akun demo tercantum di `README.md`                                                                                                                                                                                                                      |

---

## 10. Pembagian Peran (Frontend + Backend), Iterasi Kerja & Target Bonus (Maksimal 20 Poin)

Setiap anggota adalah **pemilik fitur utuh (UI/Frontend → Server/API → Database)** pada branch masing-masing (`<nama>-dev` → PR ke `dev` → PR ke `main`), wajib memenuhi minimal **10 commit** & **2 PR merged**, serta siap melakukan _live modification_ 10 menit tanpa AI.

| Anggota (NPM · Branch)                                          | Peran                    | Frontend (UI / Halaman & Komponen)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Backend & Database (Server / API / DB)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Bonus Eksplorasi                                                                  |
| :-------------------------------------------------------------- | :----------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :-------------------------------------------------------------------------------- |
| **Reiza Mohamad Aliditia** (`243040024` · `reiza-dev`)          | **Ketua (Project Lead)** | Pondasi tema (`globals.css` WCAG 2.2 AA, font `Plus Jakarta Sans` & root `layout.js`, komponen dasar `shadcn/ui`), UI halaman `/masuk` (Login/Register + `?returnTo=` + validasi password _real-time_ + tombol Google OAuth putih), dan UI halaman `/profil`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Pondasi Next.js 16 + Prisma 7 + Supabase + Vercel, Better Auth (`/api/auth/[...all]`, Email/Password + Google OAuth), proteksi role `USER`/`ADMIN` di server, `/api/profil`, **AI Gemini Deskripsi Produk** (`POST /api/ai/deskripsi`), review & merge PR, koordinasi `README.md` & registrasi tim                                                                                                                                                                                                                                                                                                                                                                                                                                    | Login Sosial Google (**3**) + Fitur AI Gemini (**4**) = **7 poin**                |
| **Teguh Albab Darun** (`243040003` · `teguh-dev`)               | Anggota 1                | Seluruh UI **Dashboard Admin** (_flat surface_ `#F7F7F5`): sidebar/header admin, `/dashboard` (Checklist Onboarding Admin 6 Langkah + 4 kartu KPI & rekap), `/dashboard/produk` (tabel responsif, modal CRUD termasuk input opsional `galeriUrl`/`galeriPath`/`bahanBenang`/`ukuran`/`caraPerawatan`, upload foto, tombol AI Deskripsi, search, pagination, konfirmasi hapus), `/dashboard/kategori`, `/dashboard/pesanan` (detail custom, ubah status termasuk batalkan `MENUNGGU_PEMBAYARAN`, & input resi), plus `loading.js`/`error.js` dashboard                                                                                                                                                                                          | Route Handlers `POST /api/upload` (validasi & unggah Supabase Storage), `/api/produk` (termasuk parameter filter Tabel 5B, `?semua=true` admin, & `meta.total`), `/api/produk/[id]` (auto-delete `gambarPath` & `galeriPath` di Supabase Storage), `/api/kategori`, `/api/kategori/[id]` (tolak `400` jika masih dipakai produk), dan `GET /api/dashboard/ringkasan` (agregasi 4 KPI + status checklist onboarding)                                                                                                                                                                                                                                                                                                                   | Upload Gambar Supabase Storage (auto-delete) = **4 poin**                         |
| **Muhammad Andriansyah** (`233040010` · `andre-dev`)            | Anggota 2                | Seluruh UI **Storefront Publik**: Navbar desktop aktif, **Bottom Navigation Mobile** (maks. 5 tab) & Footer, Beranda (`/`), Katalog (`/katalog`: live search + _custom suggestions_, Layout Switch Grid/List, Filter 1 _Bottom Sheet_ mobile + tombol dinamis, _filter chips_, sort, _empty state_), Detail Produk (`/produk/[slug]`: galeri multi-foto + zoom, aturan `isHandmade`/`bisaCustom`, status stok jujur, visual swatch warna, catatan custom + tombol WA diskusi custom, blok spesifikasi vertikal tanpa _horizontal tabs_, teks statis info ongkir, sticky bar mobile), Tentang (`/tentang`: cerita & foto proses rumahan, Jasa Jahit/Permak + WA, peta lokal, Garansi Retur), `not-found.js`, dan `loading.js`/`error.js` publik | Query Prisma di Server Component untuk Beranda, Katalog, & Detail Produk; Route Handler `GET /api/produk/suggestions`; modul server **`src/lib/wilayah.js`** (fetch daftar Provinsi dari **API Wilayah Indonesia** untuk Server Component + `loading.js` & `error.js`, selesai di Fase 1); `metadata` dinamis & statis publik; koordinasi data produk & foto asli UMKM (termasuk close-up/skala)                                                                                                                                                                                                                                                                                                                                      | -                                                                                 |
| **Dion Marshall Avalon Adhiseputro** (`243040030` · `dion-dev`) | Anggota 3                | Seluruh UI **Alur Transaksi User** (stepper 4 langkah): `/keranjang` (header fokus, pilih semua & hapus terpilih, kartu responsif dengan stepper `44×44 px` & hapus, ringkasan _sticky_ desktop & _sticky bar_ mobile berbasis item terpilih, _empty state_), `/checkout` (form alamat + dropdown Kota memakai props Provinsi dari `src/lib/wilayah.js`, ringkasan ongkir transparan & total, popup Midtrans Snap), `/pesanan` (riwayat, badge 7 status, **Visual Progress Stepper 4 Tahap**, tombol Lanjutkan Pembayaran, info resi + tombol Salin Resi, tombol Pesanan Diterima), dan `loading.js`/`error.js` transaksi                                                                                                                      | Route Handlers `/api/keranjang` (`GET`/`POST`/`DELETE` _bulk delete_, validasi `bisaCustom`), `/api/keranjang/[id]` (`PATCH`/`DELETE`, validasi stok & kepemilikan), `GET /api/ongkir` (kalkulasi `TarifOngkir` + fallback `"DEFAULT"`), `/api/pesanan` (reserve stok atomik `$transaction`, buat `snapToken` Midtrans), `/api/pesanan/[id]` (validasi transisi status termasuk batal `MENUNGGU_PEMBAYARAN` + restock & input resi), `/api/webhooks/midtrans` (verifikasi SHA512, set `LUNAS` & restock _idempotent_), **Notifikasi Email Resend** (`LUNAS`, `DIKEMAS`, `DIKIRIM`), menyiapkan **bukti persetujuan UMKM**, dan menggabungkan koleksi uji **Postman** di `docs/` (tiap anggota menguji & menyerahkan request fiturnya) | Midtrans Sandbox (**4**) + Resend (**2**) + Klien Nyata UMKM (**3**) = **9 poin** |

_Total potensi bonus: **20 / 20 poin maksimal** (dihitung setelah seluruh fitur wajib A–G berjalan mulus di URL live Vercel)._

### Rencana Iterasi Bertahap (Deploy Sejak Awal — 1 PR = 1 Irisan Fokus)

Setiap akhir fase ditutup dengan **PR `dev -> main`** agar URL Production Vercel selalu aktif dan terbarui sejak awal (memenuhi target _Progress Check_ tanpa menunggu akhir).

- **Fase 0 — Pondasi Bersama (`reiza-dev` → `dev` → `main`):** Dokumentasi (`docs/`, `README.md`), design tokens WCAG 2.2 AA (`globals.css`), Prisma 7 + Supabase + migrasi + seed awal (termasuk `TarifOngkir`), Better Auth dasar + deploy awal Vercel.
- **Fase 1 — Fitur Inti Paralel & Siap Progress Check (PR 1 tiap anggota → `dev` → `main`):**
  - `reiza-dev`: UI & logika `/masuk` (Email/Password + validasi _real-time_ + `?returnTo=` + Google OAuth), server guard role, & `/profil`.
  - `teguh-dev`: Layout Dashboard Admin, `POST /api/upload`, & CRUD Kategori (`/api/kategori` + UI `/dashboard/kategori`).
  - `andre-dev`: Navbar/Bottom Nav Mobile/Footer aktif, UI & query Beranda `/`, Katalog `/katalog` (live search + `/api/produk/suggestions` + Layout Switch + Filter 1 _Bottom Sheet_), `not-found.js`, serta **modul server `src/lib/wilayah.js`** (fetch Provinsi API Wilayah Indonesia) agar siap dipakai Dion di Fase 2.
  - `dion-dev`: CRUD Keranjang (`/api/keranjang`, `/api/keranjang/[id]` + UI `/keranjang`) & `GET /api/ongkir` (`TarifOngkir`).
- **Fase 2 — Fitur Lanjutan & Integrasi (PR 2+ tiap anggota → `dev` → `main`):**
  - `reiza-dev`: Endpoint `POST /api/ai/deskripsi` (Gemini API) & integrasi data `/profil` untuk _auto-fill_ checkout.
  - `teguh-dev`: CRUD Produk & Stok (`/api/produk` + UI `/dashboard/produk` + input spesifikasi opsional & `galeriUrl`/`galeriPath` + tombol AI + auto-delete foto utama & galeri), `GET /api/dashboard/ringkasan`, Ringkasan & Checklist Onboarding `/dashboard`, & UI `/dashboard/pesanan`.
  - `andre-dev`: UI & query Detail Produk `/produk/[slug]` (galeri multi-foto, visual swatch, tombol WA custom, spesifikasi vertikal, teks statis ongkir) & `/tentang`.
  - `dion-dev`: UI `/checkout` (memanggil `getProvinsi()` dari `src/lib/wilayah.js` di Server Component + `loading.js`/`error.js`), `/api/pesanan`, Midtrans Snap + `/api/webhooks/midtrans`, `/api/pesanan/[id]` (termasuk batal `MENUNGGU_PEMBAYARAN` + restock), UI `/pesanan` (Visual Progress Stepper 4 Tahap & salin resi), Email Resend, & ekspor koleksi Postman ke `docs/`.
- **Fase 3 — Pengujian Akhir & Rilis Final (`dev` → `main`):** Audit `npm run build`, uji responsif HP (`360px`) & desktop (`1280px`), Design QA (kontras WCAG 2.2 AA & target sentuh `44×44 px`), cek seluruh skenario sukses & gagal API di Postman, lengkapi `README.md` (ERD, akun demo, AI Log, klaim bonus), lalu rilis final ke `main`.

---

## 11. Kriteria Penerimaan (Acceptance Criteria) & Batas Lingkup v1

1. Seluruh fitur wajib **A–G** (Bagian 9) berjalan di URL live Vercel tanpa error di console browser dan lolos `npm run build`.
2. Produk dengan `isHandmade = false` dan `bisaCustom = false` (kategori _Alat & Bahan_) **tidak pernah** menampilkan keterangan handmade, badge _Bisa Custom_, tombol WA custom, maupun menyimpan catatan custom; kartu katalog untuk produk rajut hanya menampilkan badge pembeda (`Bisa Custom` / `PO` / stok terbatas jujur `Sisa X`).
3. Semua rute `/dashboard/*` dan endpoint mutasi (`POST`/`PATCH`/`DELETE`) menolak akses tanpa izin di server dengan status `401` atau `403`.
4. Menghapus kategori yang masih dipakai produk selalu ditolak `400`; mengedit/menghapus produk otomatis menghapus `gambarPath` dan `galeriPath` terkait di Supabase Storage tanpa merusak histori `DetailPesanan`.
5. Antarmuka memenuhi standar aksesibilitas **WCAG 2.2 AA** di `docs/DESIGN.md` (kontras teks `>= 4,5:1`, non-teks `>= 3:1`, target sentuh mobile `>= 44×44 px`), bebas _dark pattern_ (tanpa stok/countdown/ulasan palsu), serta memiliki 4 UI state lengkap (`loading.js`, `error.js`, _empty state_, `not-found.js`).
6. Setiap anggota memiliki minimal **10 commit** & **2 PR merged** atas akun GitHub masing-masing, file `.env` tidak pernah ter-commit, dan `.env.example` serta `prisma/migrations/` lengkap di repository.

> **Catatan Batas Lingkup v1 (Tugas Besar):**
>
> 1. Pengguna yang belum login dan diarahkan lewat `/masuk?returnTo=/produk/[slug]` akan kembali ke halaman produk asal, namun **pilihan warna dan teks catatan custom yang belum disimpan akan ter-reset** setelah redirect login.
> 2. Pembatalan pesanan oleh Admin hanya berlaku untuk status `MENUNGGU_PEMBAYARAN`; pembatalan/refund otomatis pasca-`LUNAS` tidak termasuk dalam v1.
> 3. Fitur multi-penjual (model `Toko`), _Guest Checkout_ tanpa akun, login OTP WhatsApp, tabel `Ulasan` bergambar & rating, serta foto potongan benang per swatch warna dicatat sebagai **pengembangan pasca-Tubes** agar v1 tetap fokus, stabil, dan bebas data palsu.
