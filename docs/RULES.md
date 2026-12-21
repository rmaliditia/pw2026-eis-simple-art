# Aturan Kerja Tim & Standar Kode (`RULES.md`) — Ei's Simple Art

Dokumen ini menjadi panduan operasional bagi seluruh anggota tim **Korban Titik Koma** dan asisten AI selama pengembangan aplikasi **Ei's Simple Art**. Seluruh aturan di sini wajib dipatuhi agar kode tetap rapi, aman, mudah di-review, dan siap dipresentasikan sesuai *Spesifikasi Tugas Besar Praktikum Web 2026/2027*.

---

## 1. Sumber Kebenaran Tunggal (*Single Source of Truth*)

Sebelum menulis kode atau memberi prompt ke AI, selalu rujuk 4 dokumen berikut:

1. **`docs/PRD.md`** — Fitur, kontrak REST API, pembagian peran, aturan bisnis kritis, dan target bonus.
2. **`docs/DATABASE.md`** — Skema Prisma 7 (10 tabel), relasi *many-to-many*, aturan `seed.js`, dan migrasi.
3. **`docs/DESIGN.md`** — Palet warna WCAG 2.2 AA, tipografi `Plus Jakarta Sans`, target sentuh `44×44 px`, dan aturan tampilan.
4. **`docs/RULES.md`** — Standar kode, Git workflow, keamanan, dan aturan penggunaan AI (dokumen ini).

---

## 2. Standar Kode & Arsitektur Next.js 16

* **Bahasa & Direktori:** Gunakan **JavaScript** (bukan TypeScript), App Router di dalam `src/app/`, dan import alias `@/*`.
* **Server Component First:** Semua halaman dan komponen adalah **Server Component secara default**. Tambahkan `'use client'` **hanya** pada komponen yang memakai state, event handler, hook browser, atau library interaktif.
* **4 UI State Wajib:** Setiap segmen halaman utama wajib memiliki:
  1. `loading.js` (skeleton yang selaras dengan layout),
  2. `error.js` (pesan ramah Bahasa Indonesia + tombol `Coba Lagi`),
  3. *Empty state* (ilustrasi/ikon ringan + 1 tombol jalan keluar),
  4. `src/app/not-found.js` (404 custom, termasuk untuk `slug`/`id` yang tidak ada di database).
* **Penamaan & Konsistensi:**
  * Nama properti JSON di API, Prisma, dan React props **harus persis sama** dengan kontrak di `PRD.md` & `DATABASE.md` (`camelCase`).
  * Komponen React memakai `PascalCase` (mis. `ProductCard.jsx`), fungsi/variabel memakai `camelCase`, dan konstanta memakai `UPPER_SNAKE_CASE`.
  * Dilarang menggunakan istilah **"Studio"** untuk merujuk tempat produksi; gunakan **"usaha rumahan"** atau **"Ciawigebang, Kuningan"**.

---

## 3. Aturan Database (Prisma 7) & REST API

* **Versi Paket Terkunci:** Selalu gunakan `prisma@7`, `@prisma/client@7`, dan `@prisma/adapter-pg@7`. Dilarang melakukan upgrade ke Prisma 8 RC.
* **Singleton Prisma:** Impor instance database **hanya** dari `@/lib/prisma`. Jangan membuat `new PrismaClient()` di dalam Route Handler atau komponen.
* **Migrasi & Seed:**
  * Setiap perubahan pada `prisma/schema.prisma` wajib lewat `npx prisma migrate dev --name <deskripsi>` dan folder `prisma/migrations/` wajib di-commit.
  * `prisma/seed.js` wajib bersifat **idempotent** (gunakan `upsert` atau cek data).
* **Standar Route Handlers (`src/app/api/`):**
  * Gunakan format respons JSON seragam: `{ data, message }` untuk sukses tunggal/mutasi, `{ data, meta }` untuk daftar ter-pagination, dan `{ error, details? }` untuk gagal.
  * Gunakan kode status HTTP yang tepat: `200`, `201`, `400`, `401`, `403`, `404`, `500`.
  * **Transaksi Atomik:** Pengurangan stok saat checkout (`POST /api/pesanan`) dan *restock* saat batal/kedaluwarsa wajib berada di dalam `prisma.$transaction`.
  * **Auto-Delete Storage:** Saat mengganti/menghapus foto di `PATCH`/`DELETE /api/produk/[id]`, wajib menghapus `gambarPath` dan `galeriPath` terkait di Supabase Storage.

---

## 4. Keamanan, Autentikasi & Proteksi Data

* **Server-Side Auth & RBAC:** Seluruh rute `/dashboard/*` dan endpoint mutasi (`POST`/`PATCH`/`DELETE`) wajib memverifikasi session, role (`USER`/`ADMIN`), dan kepemilikan resource (`userId`) di **server** — dilarang hanya menyembunyikan tombol di UI.
* **Anti-Overposting:** Validasi seluruh payload request di server. Dilarang mempercayai `harga`, `ongkosKirim`, `totalBayar`, atau `status: "LUNAS"` yang dikirim langsung dari client.
* **Isolasi Secret Key:**
  * File `.env` **dilarang keras** di-commit dan harus selalu ada di `.gitignore`.
  * Pastikan `.env.example` selalu diperbarui (tanpa isi nilai rahasia).
  * Variabel rahasia (`DATABASE_URL`, `DIRECT_URL`, `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_SECRET`, `MIDTRANS_SERVER_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `GEMINI_API_KEY`) **dilarang** memakai prefix `NEXT_PUBLIC_`.

---

## 5. Aksesibilitas & UI/UX (WCAG 2.2 AA)

* **Kontras Warna:** Teks normal wajib `>= 4,5:1` (`#2D2A26`, `#5C564E`, terakota `#A84E32`, sage `#4A6855`), komponen non-teks & border kontrol wajib `>= 3:1` (`#8C8275`).
* **Target Sentuh & Keyboard:** Semua tombol interaktif di mobile minimal `44×44 px` dengan jarak `>= 8px`, serta memiliki *focus ring* keyboard jelas (`#A84E32`).
* **Anti *Dark Pattern*:** Dilarang menampilkan stok terbatas palsu, *countdown* urgensi palsu, atau rating/ulasan rekayasa.

---

## 6. Alur Kerja Git & Pull Request

* **Struktur Branch:**
  * `main` — Production (selalu siap deploy ke Vercel). **Dilarang push langsung ke `main`.**
  * `dev` — Branch integrasi tim.
  * `<nama>-dev` — Branch kerja masing-masing anggota (`reiza-dev`, `teguh-dev`, `andre-dev`, `dion-dev`).
* **Syarat Kontribusi Individu:** Minimal **10 commit** tersebar di beberapa hari dan minimal **2 PR merged** atas akun GitHub masing-masing.
* **Format Pesan Commit:** Gunakan awalan yang jelas (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`), misalnya:
  * ✅ `feat: tambah filter bottom sheet di halaman katalog`
  * ✅ `fix: tolak akses /dashboard untuk role USER`
  * ❌ `update`, `fix`, `final fix banget`
* **Aturan PR:** 1 PR = 1 irisan fitur fokus. Wajib di-review minimal **1 anggota lain** sebelum di-merge ke `dev`. Di setiap akhir fase, lakukan PR `dev` → `main`.

---

## 7. Aturan Penggunaan AI & Integritas Akademik

Berdasarkan *Spesifikasi Tugas Besar Praktikum Web 2026/2027*, penggunaan AI dibagi menjadi 3 zona:

| Zona | Contoh Penggunaan | Ketentuan |
| :--- | :--- | :--- |
| **HIJAU** | Bertanya konsep, meminta penjelasan error, brainstorming, review kode/skema. | **Bebas** |
| **KUNING** | Menghasilkan kode, komponen, Route Handler, atau data seed lewat AI. | **Boleh**, wajib dibaca, dites, dipahami, dan **dicatat di AI Log `README.md`** |
| **MERAH** | Membuat aplikasi utuh dengan AI app builder (v0, Lovable, Bolt, dll.), memasukkan isi `.env`/API key ke AI, atau meng-commit kode yang tidak bisa dijelaskan pemilik fiturnya. | **Dilarang keras** |

* **Tanggung Jawab Penuh:** Setiap anggota bertanggung jawab menjelaskan kode fitur miliknya (UI → Server/API → Database) saat presentasi.
* **Live Modification:** Saat sesi *live modification* 10 menit di presentasi, **AI dilarang digunakan**.

---

## 8. Checklist Sebelum Membuat Pull Request

* [ ] Kode lolos `npm run build` tanpa error dan tidak ada error baru di console browser.
* [ ] Komponen memakai `'use client'` hanya jika benar-benar perlu.
* [ ] Responsif sudah dicek di tampilan mobile (`360px`) dan desktop (`1280px`).
* [ ] Tidak ada file `.env`, password pribadi, atau secret key yang ikut ter-commit.
* [ ] Aturan **Alat & Bahan** (`isHandmade = false`, `bisaCustom = false`, tanpa badge custom/handmade/WA) sudah dipatuhi bila menyentuh produk/keranjang.
* [ ] Jika memakai bantuan AI Zona Kuning, baris baru sudah dicatat di tabel **AI Log** pada `README.md`.