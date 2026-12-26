# Ei's Simple Art

Platform e-commerce full-stack untuk **Ei's Simple Art** — usaha rumahan kerajinan tangan (_handmade craft_) di Ciawigebang, Kabupaten Kuningan, Jawa Barat. Aplikasi ini dibangun untuk menggantikan proses katalog dan pemesanan manual lewat chat menjadi platform web terstruktur bagi produk rajut jadi, alat & bahan merajut, serta informasi jasa jahit & permak lokal.

- **Tim:** Korban Titik Koma
- **Repository:** `pw2026-eis-simple-art`
- **Live:** _https://pw2026-eis-simple-art.vercel.app_
- **Mentor:** _(Menyusul)_

---

## Anggota & Pembagian Fitur

Setiap anggota bertanggung jawab atas fitur masing-masing secara utuh (UI/Frontend → Server/API → Database).

| Nama                                 | NPM         | Peran                | Fitur yang Dipegang                                                                                                                                                  |
| :----------------------------------- | :---------- | :------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Reiza Mohamad Aliditia**           | `243040024` | Ketua (Project Lead) | Pondasi Next.js 16 + Prisma 7 + Supabase + Vercel, tema WCAG 2.2 AA, Autentikasi Better Auth (`/masuk`, Google OAuth), `/profil`, & fitur AI Gemini Deskripsi Produk |
| **Teguh Albab Darun**                | `243040003` | Anggota 1            | Dashboard Admin (`/dashboard`, 4 KPI, Checklist Onboarding), CRUD Produk & Stok (+ Upload Supabase Storage), CRUD Kategori, & Manajemen Pesanan Admin                |
| **Muhammad Andriansyah**             | `233040010` | Anggota 2            | Storefront Publik (`/`, `/katalog` + live search & filter, `/produk/[slug]`, `/tentang`, `not-found.js`) & modul API Wilayah Indonesia (`src/lib/wilayah.js`)        |
| **Dion Marshall Avalon Adhiseputro** | `243040030` | Anggota 3            | Alur Transaksi User (`/keranjang`, `/checkout`, `/pesanan`), integrasi Midtrans Sandbox + Webhook, Notifikasi Email Resend, & koleksi uji Postman (`docs/`)          |

---

## Akun Demo

_(Akan aktif setelah fase migrasi database & `prisma/seed.js` dijalankan.)_

- **Admin:** `admin@eissimpleart.demo` / `AdminDemo123!`
- **User:** `user@eissimpleart.demo` / `UserDemo123!`

_(Khusus keperluan demo, bukan password pribadi.)_

---

## ERD

_(Gambar ERD `docs/erd.png` akan ditambahkan setelah skema Prisma dan migrasi awal selesai dibuat. Rancangan 10 tabel sementara dapat dilihat di [`docs/DATABASE.md`](docs/DATABASE.md).)_

---

## Tech Stack & API Publik

- **Framework:** Next.js 16 (App Router, JavaScript, `src/`, alias `@/*`)
- **Styling & UI:** Tailwind CSS, `shadcn/ui` (tema kustom WCAG 2.2 AA), `lucide-react`, `Plus Jakarta Sans`
- **Database & Storage:** PostgreSQL (Supabase), Prisma 7 (`@prisma/adapter-pg`), Supabase Storage
- **Autentikasi:** Better Auth (Email/Password + Google OAuth)
- **API Publik:** [API Wilayah Indonesia](https://github.com/emsifa/api-wilayah-indonesia) (`emsifa/api-wilayah-indonesia`)
- **Deployment:** Vercel

---

## Cara Menjalankan di Lokal

```bash
# 1. Clone repository & install dependensi
git clone <url-repo-pw2026-eis-simple-art>
cd pw2026-eis-simple-art
npm install

# 2. Salin environment variable (jangan pernah commit file .env)
cp .env.example .env

# 3. Jalankan server development
npm run dev
```

_(Instruksi migrasi & seed Prisma akan ditambahkan setelah inisialisasi proyek Next.js dan Prisma selesai di Fase 0.)_

---

## AI Log

Catatan penggunaan AI **Zona Kuning** oleh tim selama pengembangan.

| Tanggal    | Anggota               | Tool   | Untuk apa                                                                                                                                                                                         | File / fitur                                                                                                                                                                                                                                                                              |
| :--------- | :-------------------- | :----- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-21 | Tim Korban Titik Koma | Gemini | Penyusunan & sinkronisasi dokumen spesifikasi proyek                                                                                                                                              | `docs/PRD.md`, `docs/DATABASE.md`, `docs/DESIGN.md`, `docs/RULES.md`, `README.md`                                                                                                                                                                                                         |
| 2026-12-22 | Reiza                 | Gemini | Tambah helper `isAdmin`, `verifyOwnership`, sanitasi `returnTo`, cek `expiresAt`, dan opsi `returnTo` di `requirePageAdmin`                                                                       | `src/lib/session.js`                                                                                                                                                                                                                                                                      |
| 2026-12-23 | Reiza                 | Gemini | Buat helper format Rupiah/tanggal (`Asia/Jakarta`) dan komponen badge 7 status pesanan sesuai WCAG 2.2 AA                                                                                         | `src/lib/format.js`, `src/components/shared/StatusBadge.jsx`                                                                                                                                                                                                                              |
| 2026-12-23 | Teguh                 | Claude | Layout dashboard admin kode dibantu AI (sidebar, menu HP)                                                                                                                                         | `src/app/dashboard/layout.js`, `src/app/dashboard/page.js`, `src/components/dashboard/AdminSidebar.jsx`, `src/components/dashboard/AdminMobileNav.jsx`, `src/components/dashboard/AdminTopbar.jsx`, `src/app/dashboard/loading.js`, `src/app/dashboard/error.js`                          |
| 2026-12-24 | Reiza                 | Gemini | Buat halaman login/daftar `/masuk` (Better Auth & Google OAuth), perbaiki `mapAuthError` (prioritas kode error, status HTTP, timeout), dan typo _focus ring_ tombol Google                        | `src/app/masuk/page.js`, `src/app/masuk/loading.js`, `src/app/masuk/error.js`, `src/components/auth/AuthCard.jsx`, `src/components/auth/AuthEmailForm.jsx`, `src/components/auth/GoogleAuthButton.jsx`, `src/components/auth/PasswordRuleHint.jsx`, `src/components/auth/auth-helpers.js` |
| 2026-12-24 | Reiza                 | Gemini | Hardening pool koneksi Prisma (`max`, `idleTimeoutMillis`, `connectionTimeoutMillis`, `keepAlive`, `keepAliveInitialDelayMillis`, listener error, dan cache adapter)                              | `src/lib/prisma.js`                                                                                                                                                                                                                                                                       |
| 2026-12-24 | Reiza                 | Gemini | Hardening pool koneksi Prisma (`max`, `idleTimeoutMillis`, `connectionTimeoutMillis`, `keepAlive`, `keepAliveInitialDelayMillis`, listener error, dan cache adapter)                              | `src/lib/prisma.js`                                                                                                                                                                                                                                                                       |
| 2026-12-24 | Reiza                 | Gemini | Revisi layout dashboard admin (penyatuan header mobile, FAB `+` mobile, tombol hamburger tanpa border, placeholder `/dashboard`, migrasi `signOut` ke `auth-client` dan fallback `retry`/`reset`) | `src/app/dashboard/layout.js`, `src/app/dashboard/page.js`, `src/app/dashboard/error.js`, `src/components/dashboard/AdminMobileNav.jsx`, `src/components/dashboard/AdminSidebar.jsx`, `src/components/dashboard/AdminTopbar.jsx`                                                          |
| 2026-12-25 | Reiza           | Gemini | Implementasi navigasi publik (`PublicNavbar`, `BottomNav`, `Footer`), pembungkus `StorefrontShell` dan pemasangannya di root layout, serta halaman 404 kustom | `src/components/storefront/PublicNavbar.jsx`, `src/components/storefront/BottomNav.jsx`, `src/components/storefront/Footer.jsx`, `src/components/storefront/StorefrontShell.jsx`, `src/app/layout.js`, `src/app/not-found.js` |
| 2026-12-25 | Dion            | Gemini | Implementasi REST API Keranjang (`GET`/`POST` tambah & gabung item, validasi stok, aturan keras `bisaCustom`, serta `PATCH`/`DELETE` dengan `requireAuth` & `verifyOwnership`) | `src/app/api/keranjang/route.js`, `src/app/api/keranjang/[id]/route.js` |
| 2026-12-25 | Dion            | Gemini | Implementasi halaman `/keranjang` (`loading.js`, `error.js`), komponen reusable `TransactionStepper`, `CartClient`, dan `CartItemCard` sesuai token WCAG 2.2 AA | `src/app/keranjang/page.js`, `src/app/keranjang/loading.js`, `src/app/keranjang/error.js`, `src/components/transaksi/TransactionStepper.jsx`, `src/components/keranjang/CartClient.jsx`, `src/components/keranjang/CartItemCard.jsx` |
| 2026-12-25 | Dion            | Gemini | Implementasi REST API Cek Ongkir publik (`GET` berdasarkan `?kodeProvinsi=...` dengan validasi format dan fallback otomatis ke baris `"DEFAULT"`) | `src/app/api/ongkir/route.js` |
| Tanggal    | Anggota               | Tool   | Untuk apa                                                                                                                                                                                                                                                                                                                            | File / fitur                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| :--------- | :-------------------- | :----- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-21 | Tim Korban Titik Koma | Gemini | Penyusunan & sinkronisasi dokumen spesifikasi proyek                                                                                                                                                                                                                                                                                 | `docs/PRD.md`, `docs/DATABASE.md`, `docs/DESIGN.md`, `docs/RULES.md`, `README.md`                                                                                                                                                                                                                                                                                                                                                                                                      |
| 2026-12-22 | Reiza                 | Gemini | Tambah helper `isAdmin`, `verifyOwnership`, sanitasi `returnTo`, cek `expiresAt`, dan opsi `returnTo` di `requirePageAdmin`                                                                                                                                                                                                          | `src/lib/session.js`                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 2026-12-23 | Reiza                 | Gemini | Buat helper format Rupiah/tanggal (`Asia/Jakarta`) dan komponen badge 7 status pesanan sesuai WCAG 2.2 AA                                                                                                                                                                                                                            | `src/lib/format.js`, `src/components/shared/StatusBadge.jsx`                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 2026-12-23 | Teguh                 | Claude | Layout dashboard admin kode dibantu AI (sidebar, menu HP)                                                                                                                                                                                                                                                                            | `src/app/dashboard/layout.js`, `src/app/dashboard/page.js`, `src/components/dashboard/AdminSidebar.jsx`, `src/components/dashboard/AdminMobileNav.jsx`, `src/components/dashboard/AdminTopbar.jsx`, `src/app/dashboard/loading.js`, `src/app/dashboard/error.js`                                                                                                                                                                                                                       |
| 2026-12-24 | Reiza                 | Gemini | Buat halaman login/daftar `/masuk` (Better Auth & Google OAuth), perbaiki `mapAuthError` (prioritas kode error, status HTTP, timeout), dan typo _focus ring_ tombol Google                                                                                                                                                           | `src/app/masuk/page.js`, `src/app/masuk/loading.js`, `src/app/masuk/error.js`, `src/components/auth/AuthCard.jsx`, `src/components/auth/AuthEmailForm.jsx`, `src/components/auth/GoogleAuthButton.jsx`, `src/components/auth/PasswordRuleHint.jsx`, `src/components/auth/auth-helpers.js`                                                                                                                                                                                              |
| 2026-12-24 | Reiza                 | Gemini | Hardening pool koneksi Prisma (`max`, `idleTimeoutMillis`, `connectionTimeoutMillis`, `keepAlive`, `keepAliveInitialDelayMillis`, listener error, dan cache adapter)                                                                                                                                                                 | `src/lib/prisma.js`                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 2026-12-24 | Reiza                 | Gemini | Hardening pool koneksi Prisma (`max`, `idleTimeoutMillis`, `connectionTimeoutMillis`, `keepAlive`, `keepAliveInitialDelayMillis`, listener error, dan cache adapter)                                                                                                                                                                 | `src/lib/prisma.js`                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 2026-12-24 | Reiza                 | Gemini | Revisi layout dashboard admin (penyatuan header mobile, FAB `+` mobile, tombol hamburger tanpa border, placeholder `/dashboard`, migrasi `signOut` ke `auth-client` dan fallback `retry`/`reset`)                                                                                                                                    | `src/app/dashboard/layout.js`, `src/app/dashboard/page.js`, `src/app/dashboard/error.js`, `src/components/dashboard/AdminMobileNav.jsx`, `src/components/dashboard/AdminSidebar.jsx`, `src/components/dashboard/AdminTopbar.jsx`                                                                                                                                                                                                                                                       |
| 2026-12-25 | Reiza                 | Gemini | Implementasi navigasi publik (`PublicNavbar`, `BottomNav`, `Footer`), pembungkus `StorefrontShell` dan pemasangannya di root layout, serta halaman 404 kustom                                                                                                                                                                        | `src/components/storefront/PublicNavbar.jsx`, `src/components/storefront/BottomNav.jsx`, `src/components/storefront/Footer.jsx`, `src/components/storefront/StorefrontShell.jsx`, `src/app/layout.js`, `src/app/not-found.js`                                                                                                                                                                                                                                                          |
| 2026-12-25 | Reiza                 | Gemini | Implementasi halaman `/profil` responsif (4 bagian profil, modal edit desktop, sub-halaman `/profil/edit` mobile), helper Supabase Storage dan API upload/hapus foto `/api/profil/foto` (bucket `avatar`), komponen UI (`ConfirmDialog`, `ProfileAvatar`, `ProfileToast`, `EditProfilForm`), serta state `loading.js` dan `error.js` | `src/lib/supabase-storage.js`, `src/app/api/profil/foto/route.js`, `src/components/ui/ConfirmDialog.jsx`, `src/components/profil/ProfileAvatar.jsx`, `src/components/profil/ProfileToast.jsx`, `src/components/profil/EditProfilForm.jsx`, `src/components/profil/ProfilView.jsx`, `src/components/profil/EditProfilPageClient.jsx`, `src/app/profil/page.js`, `src/app/profil/edit/page.js`, `src/app/profil/loading.js`, `src/app/profil/error.js`, `src/app/profil/edit/loading.js` |

---

## Fitur Eksplorasi yang Direncanakan

_(Lokasi kode akan dilengkapi setelah masing-masing fitur selesai diimplementasikan dan berjalan di URL live Vercel.)_

- **Login Sosial Google** (Better Auth) — _Reiza_
- **Fitur AI Gemini** (Generator Deskripsi Produk) — _Reiza_
- **Upload Gambar** (Supabase Storage + auto-delete) — _Teguh_
- **Klien Nyata UMKM** (Ei's Simple Art + bukti persetujuan) — _Andriansyah_
- **Payment Gateway** (Midtrans Sandbox + Webhook) — _Dion_
- **Notifikasi Email** (Resend) — _Dion_

---

## Dokumentasi Proyek

- [`docs/PRD.md`](docs/PRD.md) — Kebutuhan produk, kontrak REST API, pembagian peran, & kriteria penerimaan.
- [`docs/DATABASE.md`](docs/DATABASE.md) — Rancangan skema Prisma 7, aturan integritas data, & data seed.
- [`docs/DESIGN.md`](docs/DESIGN.md) — Panduan desain visual, palet warna WCAG 2.2 AA, & standar UX.
- [`docs/RULES.md`](docs/RULES.md) — Standar kode, alur kerja Git/PR, keamanan, & aturan penggunaan AI.
