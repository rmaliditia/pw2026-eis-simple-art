# Ei's Simple Art

Platform e-commerce full-stack untuk **Ei's Simple Art** — usaha rumahan kerajinan tangan (_handmade craft_) di Ciawigebang, Kabupaten Kuningan, Jawa Barat. Aplikasi ini menggantikan proses katalog dan pemesanan manual lewat chat menjadi platform terstruktur untuk produk rajut jadi (boneka amigurumi, tas, dompet, aksesoris), alat & bahan merajut, serta halaman informasi jasa jahit & permak lokal.

- **Tim:** Korban Titik Koma
- **Repository:** `pw2026-eis-simple-art`
- **Live URL:** https://pw2026-eis-simple-art.vercel.app/
- **Mentor:** Kang Biagi

---

## Anggota & Pembagian Fitur

Setiap anggota memegang fitur secara utuh dari UI/Frontend → Server/API → Database pada branch masing-masing.

| Nama                                 | NPM         | Branch      | Peran                | Fitur yang Dipegang                                                                                                                                                                                                                                                                                                                   |
| :----------------------------------- | :---------- | :---------- | :------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Reiza Mohamad Aliditia**           | `243040024` | `reiza-dev` | Ketua (Project Lead) | Pondasi Next.js 16 + Prisma 7 + Supabase + Vercel, tema WCAG 2.2 AA (`globals.css`, `layout.js`, `shadcn/ui`), Autentikasi Better Auth (`/masuk`, Google OAuth), `/profil` (`/api/profil`, `/api/profil/foto`), & AI Gemini Deskripsi Produk (`POST /api/ai/deskripsi`)                                                               |
| **Teguh Albab Darun**                | `243040003` | `teguh-dev` | Anggota 1            | Dashboard Admin (`/dashboard`, Checklist Onboarding 6 Langkah, 4 KPI via `/api/dashboard/ringkasan`), CRUD Produk & Stok (`/dashboard/produk`, `/api/produk`, `/api/upload` Supabase Storage + auto-delete), CRUD Kategori (`/dashboard/kategori`, `/api/kategori`), & Manajemen Pesanan (`/dashboard/pesanan`)                       |
| **Muhammad Andriansyah**             | `233040010` | `andre-dev` | Anggota 2            | Storefront Publik: Beranda (`/`), Katalog (`/katalog` + live search `/api/produk/suggestions`, Filter Bottom Sheet), Detail Produk (`/produk/[slug]`), Halaman Tentang & Jasa Jahit/Permak (`/tentang`), `not-found.js`, serta modul server `src/lib/wilayah.js` (API Wilayah Indonesia)                                              |
| **Dion Marshall Avalon Adhiseputro** | `243040030` | `dion-dev`  | Anggota 3            | Alur Transaksi User: `/keranjang` (`/api/keranjang`, `/api/keranjang/[id]`), `/checkout` (`/api/ongkir`, `/api/pesanan` atomic `$transaction`, Midtrans Snap), `/pesanan` (Visual Progress Stepper 4 Tahap, `/api/pesanan/[id]`, webhook `/api/webhooks/midtrans`), Email Resend, bukti persetujuan UMKM, & koleksi Postman (`docs/`) |

---

## Akun Demo

_(Khusus keperluan demo & pengujian lokal/Vercel, bukan password pribadi.)_

| Role      | Email                     | Password        | Akses                                      |
| :-------- | :------------------------ | :-------------- | :----------------------------------------- |
| **Admin** | `admin@eissimpleart.demo` | `AdminDemo123!` | Akses penuh `/dashboard/*`                 |
| **User**  | `user@eissimpleart.demo`  | `UserDemo123!`  | Uji keranjang, checkout, profil, & pesanan |

> **Catatan:** Untuk menguji **Google OAuth** dan penerimaan **email notifikasi Resend** sungguhan, gunakan akun email aktif saat demo.

---

## ERD (Entity Relationship Diagram)

![ERD Ei's Simple Art](docs/erd.png)

Skema database terdiri dari **10 tabel** (4 tabel bawaan Better Auth + 6 model bisnis: `Kategori`, `Produk`, `KeranjangItem`, `TarifOngkir`, `Pesanan`, `DetailPesanan`) dengan 2 relasi _many-to-many_ eksplisit (`User <-> Produk` via `KeranjangItem` dan `Pesanan <-> Produk` via `DetailPesanan`). Detail lengkap ada di [`docs/DATABASE.md`](docs/DATABASE.md).

---

## Tech Stack & API Publik

- **Framework:** Next.js 16 (App Router, JavaScript, `src/`, alias `@/*`)
- **Styling & UI:** Tailwind CSS, `shadcn/ui` (tema kustom WCAG 2.2 AA), `lucide-react`, font `Plus Jakarta Sans`
- **Database & Storage:** PostgreSQL di Supabase, Prisma 7 (`@prisma/adapter-pg`), Supabase Storage (bucket `produk` & `avatar`)
- **Autentikasi:** Better Auth (Email/Password + Google OAuth)
- **API Publik:** [API Wilayah Indonesia](https://github.com/emsifa/api-wilayah-indonesia) (`emsifa/api-wilayah-indonesia`) untuk dropdown Provinsi & Kota di `/checkout` (di-fetch di Server Component lewat `src/lib/wilayah.js`)
- **Layanan Pihak Ketiga Lainnya:** Midtrans Sandbox (Snap + Webhook), Resend (email notifikasi), Gemini API (`@google/genai`)
- **Deployment:** Vercel

---

## Cara Menjalankan di Lokal

1. **Clone repository dan install dependensi**

   ```bash
   git clone [https://github.com/rmaliditia/pw2026-eis-simple-art.git](https://github.com/rmaliditia/pw2026-eis-simple-art.git)
   cd pw2026-eis-simple-art
   npm install
   ```

2. **Siapkan environment variable**
   Salin `.env.example` menjadi `.env`, lalu isi seluruh nilainya (jangan pernah men-commit file `.env`):

   ```bash
   cp .env.example .env
   ```

3. **Jalankan migrasi, generate Prisma Client, dan seed database**

   ```bash
   npx prisma migrate dev
   npx prisma generate
   npx prisma db seed
   ```

4. **Jalankan server development**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di browser.

---

## AI Log

Catatan penggunaan AI **Zona Kuning** oleh tim selama pengembangan (sesuai _Spesifikasi Tugas Besar Praktikum Web 2026/2027_).

| Tanggal | Anggota | Tool | Untuk apa | File / fitur |
| :--------- | :-------------------- | :------------ | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-21 | Tim Korban Titik Koma | Gemini | Penyusunan & sinkronisasi dokumen spesifikasi proyek | `docs/PRD.md`, `docs/DATABASE.md`, `docs/DESIGN.md`, `docs/RULES.md`, `README.md` |
| 2026-12-22 | Reiza | Gemini | Tambah helper `isAdmin`, `verifyOwnership`, sanitasi `returnTo`, cek `expiresAt`, dan opsi `returnTo` di `requirePageAdmin` | `src/lib/session.js` |
| 2026-12-22 | Reiza | Google Stitch | Eksplorasi referensi visual & susunan layout awal UI storefront/dashboard (diterjemahkan ulang ke Next.js + token WCAG 2.2 AA) | Referensi desain seluruh halaman (di luar repo) |
| 2026-12-23 | Reiza | Gemini | Buat helper format Rupiah/tanggal (`Asia/Jakarta`) dan komponen badge 7 status pesanan sesuai WCAG 2.2 AA | `src/lib/format.js`, `src/components/shared/StatusBadge.jsx` |
| 2026-12-23 | Teguh | Claude | Layout dashboard admin kode dibantu AI (sidebar, menu HP) | `src/app/dashboard/layout.js`, `src/app/dashboard/page.js`, `src/components/dashboard/AdminSidebar.jsx`, `src/components/dashboard/AdminMobileNav.jsx`, `src/components/dashboard/AdminTopbar.jsx`, `src/app/dashboard/loading.js`, `src/app/dashboard/error.js` |
| 2026-12-24 | Reiza | Gemini | Buat halaman login/daftar `/masuk` (Better Auth & Google OAuth), perbaiki `mapAuthError` (prioritas kode error, status HTTP, timeout), dan typo _focus ring_ tombol Google | `src/app/masuk/page.js`, `src/app/masuk/loading.js`, `src/app/masuk/error.js`, `src/components/auth/AuthCard.jsx`, `src/components/auth/AuthEmailForm.jsx`, `src/components/auth/GoogleAuthButton.jsx`, `src/components/auth/PasswordRuleHint.jsx`, `src/components/auth/auth-helpers.js` |
| 2026-12-24 | Reiza | Gemini | Hardening pool koneksi Prisma (`max`, `idleTimeoutMillis`, `connectionTimeoutMillis`, `keepAlive`, `keepAliveInitialDelayMillis`, listener error, dan cache adapter) | `src/lib/prisma.js` |
| 2026-12-24 | Reiza | Gemini | Revisi layout dashboard admin (penyatuan header mobile, FAB `+` mobile, tombol hamburger tanpa border, placeholder `/dashboard`, migrasi `signOut` ke `auth-client` dan fallback `retry`/`reset`) | `src/app/dashboard/layout.js`, `src/app/dashboard/page.js`, `src/app/dashboard/error.js`, `src/components/dashboard/AdminMobileNav.jsx`, `src/components/dashboard/AdminSidebar.jsx`, `src/components/dashboard/AdminTopbar.jsx` |
| 2026-12-24 | Teguh | Claude-Gemini | Membuat endpoint upload gambar (cek role ADMIN, validasi tipe & ukuran, unggah ke Supabase Storage), debugging error 500 karena URL Supabase, dan menyusun request uji Postman | `src/app/api/upload/route.js`, `docs/` (koleksi Postman) |
| 2026-12-25 | Reiza | Gemini | Implementasi navigasi publik (`PublicNavbar`, `BottomNav`, `Footer`), pembungkus `StorefrontShell` dan pemasangannya di root layout, serta halaman 404 kustom | `src/components/storefront/PublicNavbar.jsx`, `src/components/storefront/BottomNav.jsx`, `src/components/storefront/Footer.jsx`, `src/components/storefront/StorefrontShell.jsx`, `src/app/layout.js`, `src/app/not-found.js` |
| 2026-12-25 | Dion | Gemini | Implementasi REST API Keranjang (`GET`/`POST` tambah & gabung item, validasi stok, aturan keras `bisaCustom`, serta `PATCH`/`DELETE` dengan `requireAuth` & `verifyOwnership`) | `src/app/api/keranjang/route.js`, `src/app/api/keranjang/[id]/route.js` |
| 2026-12-25 | Dion | Gemini | Implementasi halaman `/keranjang` (`loading.js`, `error.js`), komponen reusable `TransactionStepper`, `CartClient`, dan `CartItemCard` sesuai token WCAG 2.2 AA | `src/app/keranjang/page.js`, `src/app/keranjang/loading.js`, `src/app/keranjang/error.js`, `src/components/transaksi/TransactionStepper.jsx`, `src/components/keranjang/CartClient.jsx`, `src/components/keranjang/CartItemCard.jsx` |
| 2026-12-25 | Dion | Gemini | Implementasi REST API Cek Ongkir publik (`GET` berdasarkan `?kodeProvinsi=...` dengan validasi format dan fallback otomatis ke baris `"DEFAULT"`) | `src/app/api/ongkir/route.js` |
| 2026-12-25 | Reiza | Gemini | Implementasi halaman `/profil` responsif (4 bagian profil, modal edit desktop, sub-halaman `/profil/edit` mobile), helper Supabase Storage dan API upload/hapus foto `/api/profil/foto` (bucket `avatar`), komponen UI (`ConfirmDialog`, `ProfileAvatar`, `ProfileToast`, `EditProfilForm`), serta state `loading.js` dan `error.js` | `src/lib/supabase-storage.js`, `src/app/api/profil/foto/route.js`, `src/components/ui/ConfirmDialog.jsx`, `src/components/profil/ProfileAvatar.jsx`, `src/components/profil/ProfileToast.jsx`, `src/components/profil/EditProfilForm.jsx`, `src/components/profil/ProfilView.jsx`, `src/components/profil/EditProfilPageClient.jsx`, `src/app/profil/page.js`, `src/app/profil/edit/page.js`, `src/app/profil/loading.js`, `src/app/profil/error.js`, `src/app/profil/edit/loading.js` |
| 2026-12-25 | Teguh | Claude | Membuat Route Handler GET dan POST kategori (validasi, slug, cek admin) | `src/app/api/kategori/route.js` |
| 2026-12-25 | Teguh | Claude | Debug error seed (alias `@/` tidak terbaca `tsx`) | `src/lib/prisma.js` |
| 2026-12-26 | Tim Korban Titik Koma | Claude | Sinkronisasi dokumen spesifikasi, README, dan `.env.example` | `docs/*.md`, `README.md`, `.env.example` |
| 2026-12-27 | Reiza | Gemini | Implementasi halaman Beranda storefront, komponen `ProductCard` reusable, skeleton loading, error boundary, serta penyesuaian tata letak kategori horizontal dan kartu produk | `src/components/storefront/ProductCard.jsx`, `src/app/page.js`, `src/app/loading.js`, `src/app/error.js`, `public/beranda-boneka-tas.jpeg`, `public/beranda-ibu-merajut.jpeg` |
| 2026-12-27 | Reiza | Gemini | Implementasi halaman Katalog publik beserta loading skeleton dan error boundary, endpoint saran pencarian (`/api/produk/suggestions`), komponen `SearchSuggestions`, `FilterSheet` compact, `CatalogControls` (popover urutkan + toggle grid/list), `ActiveFilterChips` desktop, serta integrasi hybrid search suggestions pada `PublicNavbar` | `src/app/api/produk/suggestions/route.js`, `src/app/katalog/page.js`, `src/app/katalog/loading.js`, `src/app/katalog/error.js`, `src/components/katalog/SearchSuggestions.jsx`, `src/components/katalog/FilterSheet.jsx`, `src/components/katalog/CatalogControls.jsx`, `src/components/katalog/ActiveFilterChips.jsx`, `src/components/storefront/PublicNavbar.jsx` |
| 2026-12-27 | Reiza | Gemini | Implementasi modul server helper API Wilayah Indonesia (`getProvinsi()` dari `emsifa/api-wilayah-indonesia` v2) dengan normalisasi `kodeProvinsi`/`namaProvinsi`, caching revalidasi 24 jam, batas timeout 8 detik, dan penanganan error terkontrol untuk kebutuhan Server Component `/checkout` (backup fitur Andriansyah) | `src/lib/wilayah.js` |
| 2026-12-28 | Reiza | Gemini | Perbaiki cek role admin (`isAdmin(session.user)`), tambah helper `toOrigin()` dan system env Vercel di `trustedOrigins`/`baseURL`, abaikan `src/generated/**` di ESLint, serta bersihkan error & warning lint (`setState` di `useEffect`, dependency `useMemo`, `window.location.assign`, dan `<img>` ke `next/image`) | `src/components/storefront/StorefrontShell.jsx`, `src/lib/auth.js`, `eslint.config.mjs`, `src/components/auth/AuthEmailForm.jsx`, `src/components/katalog/SearchSuggestions.jsx`, `src/components/dashboard/AdminSidebar.jsx`, `src/components/keranjang/CartItemCard.jsx`, `README.md` |
| 2026-12-28 | Andre | Gemini | Implementasi halaman `/tentang` beserta `loading.js` dan `error.js` sesuai aturan desain & PR review | `src/app/tentang/page.js`, `src/app/tentang/loading.js`, `src/app/tentang/error.js` |
| 2026-12-28 | Reiza | Gemini | Implementasi endpoint `POST /api/ai/deskripsi` dengan `@google/genai` (`gemini-3.5-flash-lite`), proteksi `requireAdmin`, validasi input ketat, aturan keras kategori `alat-dan-bahan` & anti-_dark pattern_, penanganan error ramah (`400`/`429`/`502`/`503`/`500`), serta audit kontrak `GET /api/profil` dan snippet _auto-fill_ `/checkout` | `src/app/api/ai/deskripsi/route.js`, `package.json`, `README.md` |
| 2026-12-29 | Andre | Gemini | Pembaruan halaman detail produk (PDP): pemindahan pemilih warna/varian, jumlah, catatan custom, dan subtotal ke Modal (desktop) & Bottom Sheet geser (mobile) via createPortal, penyempurnaan Lightbox foto (createPortal, double-tap zoom, keterangan subcaption, dan badge status stok), penambahan strip info cepat di bawah foto, sinkronisasi state stok habis (Stok Habis/Slot Penuh) beserta CTA lanjutan WhatsApp/Katalog, normalisasi estimasiHariPo & openGraph.images, serta pembuatan loading.js, error.js, dan not-found.js (dengan 4 rekomendasi produk terbaru) | `src/app/produk/[slug]/page.js`, `src/components/produk/ProductGallery.jsx`, `src/components/produk/ProductPurchaseBox.jsx`, `src/app/produk/[slug]/loading.js`, `src/app/produk/[slug]/error.js`, `src/app/produk/[slug]/not-found.js` |
| 2026-12-29 | Andre | Gemini | Revisi konten & tata letak `/tentang` (cerita usaha, lini usaha, jasa jahit/permak, garansi, peta lokasi) serta penambahan aset foto | `src/app/tentang/page.js`, `public/tentang-jasa-jahit.jpeg`, `public/tentang-koleksi-dan-bahan.jpeg`, `public/tentang-proses-merajut.jpeg` |
| 2026-12-29 | Teguh | Claude | Audit tree folder, verifikasi rencana dengan prisma.js, session.js, dan supabase-storage.js (tanpa paket baru), lalu membuat endpoint produk (filter PRD 5B, ?semua=true khusus ADMIN, aturan alat-dan-bahan, validasi galeri, auto-delete Storage di luar transaksi). Diverifikasi manual lewat Postman & npm run build. | `src/app/api/produk/route.js`, `src/app/api/produk/[id]/route.js` |
| 2026-12-30 | Teguh | Claude | Audit `src/app/api/produk/route.js` & tambah filter `status` (`ADMIN` + `semua=true`, sinkron `meta.total`), lalu susun dan buat UI `/dashboard/produk` beserta komponen `Product*.jsx` dan `productUtils.js` (aturan `alat-dan-bahan`, pasangan path Storage, upload saat simpan, toggle `isAktif`, draf AI). Diverifikasi manual lewat Postman (`200`) & `npm run build`. | `src/app/api/produk/route.js`, `src/app/dashboard/produk/*`, `src/components/dashboard/Product*.jsx`, `src/components/dashboard/productUtils.js` |
| 2026-12-30 | Teguh | Gemini | Revamp shell dashboard (breadcrumb di `AdminTopbar`, grup navigasi `AdminSidebar`, page header `/dashboard`) dan halaman `/dashboard/kategori`: tambah 4 kartu KPI (`CategoryKpiCards`), chip filter status (`Semua`/`Terisi`/`Kosong`) sudut `rounded-lg` sejajar 3 kolom di mobile, pencarian nama/slug & dropdown urutan di UI dan `GET /api/kategori`, tombol aksi icon-only `44×44px` WCAG 2.2 AA, serta pembaruan pagination, empty state, dan loading skeleton | `src/app/api/kategori/route.js`, `src/app/dashboard/page.js`, `src/app/dashboard/kategori/page.js`, `src/app/dashboard/kategori/loading.js`, `src/components/dashboard/AdminSidebar.jsx`, `src/components/dashboard/AdminTopbar.jsx`, `src/components/dashboard/CategoryCardList.jsx`, `src/components/dashboard/CategoryEmptyState.jsx`, `src/components/dashboard/CategoryKpiCards.jsx`, `src/components/dashboard/CategoryPagination.jsx`, `src/components/dashboard/CategoryRowActions.jsx`, `src/components/dashboard/CategorySearch.jsx`, `src/components/dashboard/CategoryTable.jsx`, `src/components/dashboard/CategoryTableClient.jsx`, `src/components/dashboard/categoryUtils.js` |
| 2027-01-01 | Teguh | Claude | Membuat Route Handler GET ringkasan dashboard (4 KPI, pesanan terbaru, checklist onboarding) | `src/app/api/dashboard/ringkasan/route.js` |
| 2027-01-01 | Teguh | Claude | Halaman Ringkasan Toko: 4 kartu KPI (pendapatan, perlu diproses, produk terjual, menunggu pembayaran), grafik tren 30 hari, pesanan terbaru, produk terlaris, label periode, query bersama, dan perbaikan tombol Coba Lagi | `src/app/dashboard/page.js`, `src/app/dashboard/loading.js`, `src/app/dashboard/error.js`, `src/app/api/dashboard/ringkasan/route.js`, `src/lib/dashboard-ringkasan.js`, `src/components/dashboard/DashboardKpiCards.jsx`, `src/components/dashboard/SalesTrend.jsx`, `src/components/dashboard/RecentOrders.jsx`, `src/components/dashboard/TopProducts.jsx` |
| 2026-12-31 | Andre | Gemini | Penambahan halaman 404 produk (`src/app/produk/[slug]/not-found.js`) serta implementasi UI manajemen pesanan Fase 2 (data contoh/UI-only, filter 7 status, modal detail warna & catatan custom, input kurir/resi wajib untuk status Dikirim, konfirmasi pembatalan, toggle aktif item custom khusus, dan perbaikan default import `ConfirmDialog`) | `src/app/produk/[slug]/not-found.js`, `src/app/dashboard/pesanan/page.js`, `src/app/dashboard/pesanan/loading.js`, `src/app/dashboard/pesanan/error.js`, `src/components/dashboard/PesananTableClient.jsx` |
| 2026-12-31 | Reiza | Gemini | Audit komponen `Product*.jsx`, `/dashboard/produk/page.js`, kontrak `/api/produk`, `/api/upload`, `/api/ai/deskripsi`, dan `next.config.mjs`, lalu buat ulang `productUtils.js` yang terlewat (17 export _isomorphic_: filter & query Prisma, validasi & diff payload, aturan `alat-dan-bahan`, pasangan path Storage, unggah foto, payload AI, serta helper stok & `next/image`) (backup fitur Teguh) | `src/components/dashboard/productUtils.js`, `README.md` |
| 2027-01-01 | Reiza | Gemini | Penyempurnaan menyeluruh UX/UI modul `/dashboard/produk` beserta sinkronisasi seed, API, dan komponen pendukung: tambah 4 kartu KPI (`ProductKpiCards`), toolbar + 4 chip cepat mobile, panel Urutkan (Bottom Sheet mobile, floating popover langsung terapkan di desktop) dan Filter (Bottom Sheet mobile, modal Dialog desktop dengan pratinjau cocok instan), kolom `No` & badge `PO` + meta varian/foto, modal form header/footer _fixed_ bertanda wajib `*` & tombol AI deskripsi warna Sage, paginasi rata tengah mobile & kanan desktop, skeleton `loading.js`, peningkatan `ConfirmDialog` (prop `error` `role="alert"`, `disablePointerDismissal` saat loading, scroll `max-h-[90dvh]` + `whitespace-pre-line`, migrasi token warna tema & aksesibilitas fokus/target sentuh), perapian header `AdminSidebar` (hapus sub-label "Admin"), serta verifikasi lint modul 0 error/warning + `npm run build` (backup fitur Teguh) | `prisma/seed.js`, `public/images/`, `src/app/api/produk/[id]/route.js`, `src/app/dashboard/produk/page.js`, `src/app/dashboard/produk/loading.js`, `src/components/dashboard/Product*.jsx`, `src/components/dashboard/productUtils.js`, `src/components/dashboard/AdminSidebar.jsx`, `src/components/ui/ConfirmDialog.jsx`, `README.md` |
---

## Fitur Eksplorasi (Target 20 Poin)

_Baru diklaim final setelah berjalan dan diverifikasi di URL live. Saat ini proyek berada di Fase 2 (Fitur Lanjutan & Integrasi)._

| No  | Fitur                                          | Poin | Pemilik | Lokasi Kode                                                                                       | Status                                                                 |
| :-- | :--------------------------------------------- | :--: | :------ | :------------------------------------------------------------------------------------------------ | :--------------------------------------------------------------------- |
| 1   | Login Sosial Google                            |  3   | Reiza   | `src/lib/auth.js`, `src/components/auth/GoogleAuthButton.jsx`                                     | Selesai, aktif di live                                                 |
| 2   | Fitur AI Gemini                                |  4   | Reiza   | `src/app/api/ai/deskripsi/route.js`                                                               | Endpoint & integrasi UI `/dashboard/produk` selesai, menunggu uji live |
| 3   | Upload Gambar Supabase Storage (+ auto-delete) |  4   | Teguh   | `src/app/api/upload/route.js`, `src/app/api/produk/[id]/route.js`                                 | Kode selesai (upload + auto-delete), menunggu uji live                 |
| 4   | Klien Nyata UMKM + bukti persetujuan           |  3   | Dion    | `docs/`                                                                                           | Belum (menunggu bukti persetujuan UMKM)                                |
| 5   | Payment Gateway Midtrans Sandbox               |  4   | Dion    | `src/app/api/pesanan/route.js`, `src/app/api/webhooks/midtrans/route.js`                          | Kode selesai, menunggu uji end-to-end di live                          |
| 6   | Notifikasi Email Resend                        |  2   | Dion    | `src/lib/email.js`, `src/app/api/webhooks/midtrans/route.js`, `src/app/api/pesanan/[id]/route.js` | Kode selesai, menunggu uji end-to-end di live                          |

---

## Dokumentasi Terkait

- [`docs/PRD.md`](docs/PRD.md) — Kebutuhan produk, kontrak REST API, pembagian peran, & kriteria penerimaan.
- [`docs/DATABASE.md`](docs/DATABASE.md) — Rancangan skema Prisma 7, aturan integritas data, & data seed.
- [`docs/DESIGN.md`](docs/DESIGN.md) — Panduan desain visual, palet warna WCAG 2.2 AA, & standar UX.
- [`docs/RULES.md`](docs/RULES.md) — Standar kode, alur kerja Git/PR, keamanan, & aturan penggunaan AI.
