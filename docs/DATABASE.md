# Rancangan Database & Skema Prisma 7 — Ei's Simple Art

Dokumen ini menjadi acuan tunggal struktur database **PostgreSQL (Supabase)** dan konfigurasi **Prisma 7** untuk proyek **Ei's Simple Art** (Tim **Korban Titik Koma**). Seluruh nama kolom, enum, dan aturan integritas data pada dokumen ini selaras dengan `docs/PRD.md` dan `docs/DESIGN.md`.

Total terdapat **10 tabel**: **4 tabel bawaan Better Auth** (`user`, `session`, `account`, `verification`) dan **6 model buatan sendiri** (`kategori`, `produk`, `keranjang_item`, `tarif_ongkir`, `pesanan`, `detail_pesanan`) dengan **2 relasi Many-to-Many eksplisit** (`User <-> Produk` via `KeranjangItem`, dan `Pesanan <-> Produk` via `DetailPesanan`).

---

## 1. Peta Relasi Tabel (ERD Ringkas)

    User (1) ──────< (N) Session
    User (1) ──────< (N) Account
    User (1) ──────< (N) KeranjangItem (N) >────── (1) Produk
    User (1) ──────< (N) Pesanan

    Kategori (1) ──< (N) Produk
    Produk (1) ────< (N) DetailPesanan (N) >────── (1) Pesanan
    TarifOngkir (1)< (N) Pesanan

_Catatan: Gambar ERD visual disimpan di `docs/erd.png` dan ditampilkan pada `README.md` (`![ERD](docs/erd.png)`)._

---

## 2. Konfigurasi Wajib Prisma 7 (Next.js 16 JavaScript + Supabase)

### A. Paket yang Wajib Dikunci di `package.json`

Jangan memakai `@latest` tanpa versi agar tidak otomatis terpasang Prisma 8 RC yang belum didukung Better Auth.

    npm install -D prisma@7 tsx
    npm install @prisma/client@7 @prisma/adapter-pg@7 pg dotenv

### B. Aturan Koneksi Supabase & Build Vercel

- **`DATABASE_URL`:** URL _Transaction Pooler_ Supabase (port `6543`, dipakai runtime di `src/lib/prisma.js` dan Vercel).
- **`DIRECT_URL`:** URL _Direct Connection_ Supabase (port `5432`, dipakai Prisma CLI saat `prisma migrate dev`).
- **`.gitignore`:** Tambahkan `/src/generated/prisma` agar hasil generate tidak ikut di-commit. Folder `prisma/migrations/` **wajib** ikut di-commit.
- **`package.json`:** Pastikan script build memuat `prisma generate` agar deploy Vercel tidak gagal:

  "scripts": {
  "dev": "next dev",
  "build": "prisma generate && next build",
  "start": "next start"
  }

### C. File `prisma.config.mjs` (Root Proyek)

    import "dotenv/config";
    import { defineConfig } from "prisma/config";

    export default defineConfig({
      schema: "prisma/schema.prisma",
      migrations: {
        path: "prisma/migrations",
        seed: "npx tsx prisma/seed.js",
      },
      datasource: {
        url: process.env.DIRECT_URL || process.env.DATABASE_URL,
      },
    });

### D. File Singleton `src/lib/prisma.js`

Kode di repository adalah acuan. Ringkasnya: satu `pg.Pool` + `PrismaPg`, `max` 1 di production dan 3 di development, `keepAlive` aktif, listener error pool, dan instance di-cache di `globalThis` selain production.

---

## 3. Skema Lengkap `prisma/schema.prisma`

    generator client {
      provider = "prisma-client"
      output   = "../src/generated/prisma"
    }

    datasource db {
      provider = "postgresql"
    }

    // ==========================================
    // ENUMS
    // ==========================================

    enum Role {
      USER
      ADMIN
    }

    enum StatusPesanan {
      MENUNGGU_PEMBAYARAN
      LUNAS
      DIKEMAS
      DIKIRIM
      SELESAI
      DIBATALKAN
      KADALUARSA
    }

    // ==========================================
    // GRUP 1: BETTER AUTH (4 TABEL)
    // ==========================================

    model User {
      id            String    @id
      name          String
      email         String    @unique
      emailVerified Boolean   @default(false)
      image         String?
      phone         String?   // Nullable agar login Google OAuth tidak terhambat
      role          Role      @default(USER)
      createdAt     DateTime  @default(now())
      updatedAt     DateTime  @updatedAt

      sessions       Session[]
      accounts       Account[]
      keranjangItems KeranjangItem[]
      pesanan        Pesanan[]

      @@map("user")
    }

    model Session {
      id        String   @id
      expiresAt DateTime
      token     String   @unique
      createdAt DateTime @default(now())
      updatedAt DateTime @updatedAt
      ipAddress String?
      userAgent String?
      userId    String

      user User @relation(fields: [userId], references: [id], onDelete: Cascade)

      @@index([userId])
      @@map("session")
    }

    model Account {
      id                    String    @id
      accountId             String
      providerId            String
      userId                String
      accessToken           String?
      refreshToken          String?
      idToken               String?
      accessTokenExpiresAt  DateTime?
      refreshTokenExpiresAt DateTime?
      scope                 String?
      password              String?
      createdAt             DateTime  @default(now())
      updatedAt             DateTime  @updatedAt

      user User @relation(fields: [userId], references: [id], onDelete: Cascade)

      @@index([userId])
      @@map("account")
    }

    model Verification {
      id         String    @id
      identifier String
      value      String
      expiresAt  DateTime
      createdAt  DateTime? @default(now())
      updatedAt  DateTime? @updatedAt

      @@map("verification")
    }

    // ==========================================
    // GRUP 2: KATALOG & PRODUK (CRUD ADMIN)
    // ==========================================

    model Kategori {
      id        String   @id @default(cuid())
      nama      String   @unique
      slug      String   @unique
      deskripsi String?  @db.Text
      urutan    Int      @default(0)
      createdAt DateTime @default(now())
      updatedAt DateTime @updatedAt

      produk Produk[]

      @@map("kategori")
    }

    model Produk {
      id             String   @id @default(cuid())
      kategoriId     String
      nama           String
      slug           String   @unique
      deskripsi      String   @db.Text
      harga          Int      // Rupiah dalam integer (tanpa desimal/float)
      stok           Int      @default(0)
      gambarUrl      String
      gambarPath     String?  // Path objek foto utama di Supabase Storage untuk auto-delete
      galeriUrl      String[] @default([]) // Foto tambahan PDP (close-up tekstur & skala pemakaian)
      galeriPath     String[] @default([]) // Path objek foto galeri di Supabase Storage (sejajar galeriUrl)
      isHandmade     Boolean  @default(true)  // false untuk kategori Alat & Bahan
      bisaCustom     Boolean  @default(false) // false untuk kategori Alat & Bahan
      pilihanWarna   String[] @default([])
      estimasiHariPo Int?     // Null jika ready stock
      bahanBenang    String?  // Opsional, mis. "Milk Cotton 5-ply"
      ukuran         String?  // Opsional, mis. "Tinggi ±22 cm"
      caraPerawatan  String?  @db.Text // Opsional, panduan cuci/rawat produk rajut
      isAktif        Boolean  @default(true)
      createdAt      DateTime @default(now())
      updatedAt      DateTime @updatedAt

      kategori       Kategori        @relation(fields: [kategoriId], references: [id], onDelete: Restrict)
      keranjangItems KeranjangItem[]
      detailPesanan  DetailPesanan[]

      @@index([kategoriId])
      @@index([isAktif, createdAt])
      @@index([harga])
      @@map("produk")
    }

    // ==========================================
    // GRUP 3: KERANJANG (MANY-TO-MANY USER <-> PRODUK)
    // ==========================================

    model KeranjangItem {
      id            String   @id @default(cuid())
      userId        String
      produkId      String
      jumlah        Int      @default(1)
      pilihanWarna  String   @default("")
      catatanCustom String   @default("")
      createdAt     DateTime @default(now())
      updatedAt     DateTime @updatedAt

      user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)
      produk Produk @relation(fields: [produkId], references: [id], onDelete: Cascade)

      @@unique([userId, produkId, pilihanWarna, catatanCustom])
      @@index([userId])
      @@map("keranjang_item")
    }

    // ==========================================
    // GRUP 4: ONGKIR & TRANSAKSI (MANY-TO-MANY PESANAN <-> PRODUK)
    // ==========================================

    model TarifOngkir {
      id           String   @id @default(cuid())
      kodeProvinsi String   @unique // Kode dari API Wilayah Indonesia atau "DEFAULT"
      namaProvinsi String
      tarifFlat    Int
      estimasiHari String
      createdAt    DateTime @default(now())
      updatedAt    DateTime @updatedAt

      pesanan Pesanan[]

      @@map("tarif_ongkir")
    }

    model Pesanan {
      id                    String        @id @default(cuid())
      kodePesanan           String        @unique // Dipakai sebagai order_id Midtrans
      userId                String
      tarifOngkirId         String?
      namaPenerima          String
      noHpPenerima          String
      kodeProvinsi          String
      provinsi              String
      kodeKota              String
      kota                  String
      alamatLengkap         String        @db.Text
      catatanPembeli        String?       @db.Text
      subtotal              Int
      ongkosKirim           Int
      totalBayar            Int
      status                StatusPesanan @default(MENUNGGU_PEMBAYARAN)
      snapToken             String?
      snapRedirectUrl       String?
      metodePembayaran      String?
      midtransTransactionId String?       @unique
      stokDikurangi         Boolean       @default(false) // Guard idempotency
      kurir                 String?
      nomorResi             String?
      paidAt                DateTime?
      shippedAt             DateTime?
      completedAt           DateTime?
      createdAt             DateTime      @default(now())
      updatedAt             DateTime      @updatedAt

      user          User            @relation(fields: [userId], references: [id], onDelete: Restrict)
      tarifOngkir   TarifOngkir?    @relation(fields: [tarifOngkirId], references: [id], onDelete: SetNull)
      detailPesanan DetailPesanan[]

      @@index([userId, createdAt])
      @@index([status, createdAt])
      @@index([paidAt])
      @@map("pesanan")
    }

    model DetailPesanan {
      id                 String   @id @default(cuid())
      pesananId          String
      produkId           String?  // Nullable agar histori nota aman saat produk dihapus
      namaProdukSnapshot String
      hargaSnapshot      Int
      gambarUrlSnapshot  String?
      isHandmadeSnapshot Boolean  @default(true)
      jumlah             Int
      subtotalItem       Int
      pilihanWarna       String?
      catatanCustom      String?  @db.Text
      createdAt          DateTime @default(now())

      pesanan Pesanan @relation(fields: [pesananId], references: [id], onDelete: Cascade)
      produk  Produk? @relation(fields: [produkId], references: [id], onDelete: SetNull)

      @@index([pesananId])
      @@map("detail_pesanan")
    }

---

## 4. Aturan Bisnis & Integritas Data

1. **Alat & Bahan (`isHandmade = false`, `bisaCustom = false`):**
   - Saat membuat/mengubah produk di kategori `alat-dan-bahan`, server wajib memastikan `isHandmade = false` dan `bisaCustom = false`.
   - Saat `POST /api/keranjang`, server wajib memaksa `catatanCustom = ""` jika `produk.bisaCustom === false`.
2. **Proteksi Hapus Kategori (`DELETE /api/kategori/[id]`):**
   - Karena relasi `Produk -> Kategori` memakai `onDelete: Restrict`, backend wajib menghitung produk terkait terlebih dahulu dan membalas `400 Bad Request` dengan pesan jelas (_"Kategori tidak dapat dihapus karena masih memiliki produk"_).
3. **Upload & Auto-Delete Foto Utama + Galeri (Supabase Storage):**
   - File diunggah melalui `POST /api/upload` (khusus `ADMIN`, hanya `image/jpeg`, `image/png`, `image/webp`, maksimal **2 MB**) ke bucket publik `produk`. `gambarPath`/`galeriPath` menyimpan path objek **tanpa** nama bucket.
   - Foto profil: `POST`/`DELETE /api/profil/foto`, bucket publik `avatar`, path `{userId}/...`, disimpan di `user.image`. Hapus file lama hanya jika path diawali `userId` pemilik.
   - Server wajib memvalidasi `galeriUrl.length === galeriPath.length` saat `POST`/`PATCH /api/produk`.
   - Saat `PATCH /api/produk/[id]` mengganti foto utama atau membuang item foto galeri, backend wajib menghapus objek fisik lama (`gambarPath` lama dan selisih `galeriPath` yang dihapus) di Supabase Storage.
   - Saat `DELETE /api/produk/[id]` menghapus produk, backend wajib menghapus `gambarPath` dan seluruh `galeriPath` di Supabase Storage (melewati string kosong atau path non-Supabase dari data seed) agar tidak meninggalkan _orphan file_.
   - Histori `DetailPesanan` tetap aman karena `produkId` bersifat nullable (`onDelete: SetNull`) dan menyimpan field `*Snapshot`.
4. **Anti-Overselling (Atomic Reserve):**
   - Saat `POST /api/pesanan`, seluruh pengurangan stok dilakukan dalam satu `prisma.$transaction` memakai kondisi `stok: { gte: item.jumlah }` dan menandai `stokDikurangi = true`. Jika satu item saja stoknya kurang, seluruh transaksi di-rollback dan balas `400`.
5. **Webhook Midtrans Idempotent & Restock:**
   - Verifikasi `SHA512(order_id + status_code + gross_amount + MIDTRANS_SERVER_KEY)`.
   - Hanya pesanan berstatus `MENUNGGU_PEMBAYARAN` yang boleh berubah. Selain itu balas `200` tanpa mengubah data. Gunakan `updateMany` dengan kondisi status di dalam `$transaction` agar aman dari notifikasi ganda.
   - Jika status Midtrans `settlement`, atau `capture` dengan `fraud_status = accept`, set `status = LUNAS` dan `paidAt = new Date()`.
   - Jika status Midtrans `expire`/`cancel`/`deny` dan `stokDikurangi === true`, kembalikan stok seluruh `detailPesanan` ke `Produk.stok` dan ubah `stokDikurangi = false` dalam satu `$transaction`.
6. **Transisi Status Pesanan:**
   - `MENUNGGU_PEMBAYARAN -> LUNAS` / `KADALUARSA` hanya berdasarkan status Midtrans (webhook atau pengecekan server) (**dilarang diubah manual oleh admin**).
   - `MENUNGGU_PEMBAYARAN -> DIBATALKAN` oleh webhook Midtrans (`cancel`/`deny`) **atau** oleh `ADMIN` melalui `PATCH /api/pesanan/[id]` disertai **restock atomik** (`$transaction`) bila `stokDikurangi === true`, lalu set `stokDikurangi = false`. Admin dilarang membatalkan pesanan yang sudah `LUNAS`.
   - `LUNAS -> DIKEMAS` oleh `ADMIN`.
   - `DIKEMAS -> DIKIRIM` oleh `ADMIN` (wajib mengisi `kurir` dan `nomorResi`, serta set `shippedAt = new Date()`).
   - `DIKIRIM -> SELESAI` oleh `USER` pemilik pesanan atau `ADMIN` (set `completedAt = new Date()`).
   - Batas bayar 24 jam (`expiry` Snap). Pesanan yang lewat batas dicek server saat `GET`/`POST /api/pesanan`: `settlement` -> `LUNAS`; `expire` atau tidak ditemukan -> `KADALUARSA` + restock.
   - Admin membatalkan: expire dulu di Midtrans; jika sudah `settlement`, tolak `400`. Pembayaran yang masuk setelah batal/kedaluwarsa dicatat di log dan dikembalikan manual.
   - Di dalam `prisma.$transaction` gunakan hanya `tx`, bukan `prisma`, karena pool production `max: 1`.
7. **Aturan Query Katalog Publik, KPI Dashboard & Checklist Onboarding:**
   - `GET /api/produk` (default publik) dan `GET /api/produk/suggestions` wajib memfilter `isAktif: true`. Parameter `?semua=true` hanya berlaku jika sesi server terverifikasi sebagai `ADMIN`.
   - Query agregasi `GET /api/dashboard/ringkasan` memakai:
     - **Total Produk Aktif:** `COUNT(Produk)` dengan `isAktif = true`.
     - **Total Kategori:** `COUNT(Kategori)` (model `Kategori` tidak memiliki kolom `isAktif`).
     - **Pesanan Perlu Diproses:** `COUNT(Pesanan)` dengan `status IN ('LUNAS', 'DIKEMAS')`.
     - **Total Pendapatan (Omzet Produk):** `SUM(Pesanan.subtotal)` dengan `status IN ('LUNAS', 'DIKEMAS', 'DIKIRIM', 'SELESAI')` (tanpa memasukkan `ongkosKirim`).
   - **Checklist Onboarding Admin 6 Langkah** tidak memerlukan tabel baru (tetap 10 tabel): langkah berbasis data (`Kategori > 0`, `Produk > 0`, `TarifOngkir > 0`, sesi `ADMIN` aktif) dihitung otomatis dari query database, sedangkan langkah aksi non-DB (cek info WA/alamat, bagikan tautan toko, dan status lipat kartu) disimpan di `localStorage` browser admin.

---

## 5. Spesifikasi Data Seed (`prisma/seed.js`)

Seluruh proses seeding wajib bersifat **idempotent** (menggunakan `upsert` atau cek keberadaan data) agar aman dijalankan berkali-kali lewat `npx prisma db seed`.

### A. Akun Demo Default (Khusus Demo, Bukan Password Pribadi)

Pembuatan akun di `seed.js` **wajib melalui `auth.api.signUpEmail`** (agar hash password _scrypt_ Better Auth valid), lalu perbarui `role` dan `emailVerified` lewat Prisma.

| Role    | Nama                  | Email Demo                | Password Demo   | Catatan                            |
| :------ | :-------------------- | :------------------------ | :-------------- | :--------------------------------- |
| `ADMIN` | Admin Ei's Simple Art | `admin@eissimpleart.demo` | `AdminDemo123!` | Akses penuh `/dashboard/*`         |
| `USER`  | Pembeli Demo          | `user@eissimpleart.demo`  | `UserDemo123!`  | Uji keranjang, checkout, & pesanan |

_(Untuk pengujian **Google OAuth** dan penerimaan **email Resend** sungguhan, gunakan akun Gmail asli tim saat demo.)_

### B. 5 Kategori Awal

| Urutan | Nama         | Slug             |
| :----- | :----------- | :--------------- |
| 1      | Boneka       | `boneka`         |
| 2      | Tas          | `tas`            |
| 3      | Dompet       | `dompet`         |
| 4      | Aksesoris    | `aksesoris`      |
| 5      | Alat & Bahan | `alat-dan-bahan` |

### C. 12 Produk Awal (Minimal 10 Data Contoh Terpenuhi)

| No  | Nama Produk                          | Kategori     | Harga (Rp) | Stok | Handmade | Custom  | PO (Hari) | Status Harga |
| :-- | :----------------------------------- | :----------- | ---------: | ---: | :------- | :------ | :-------- | :----------- |
| 1   | Boneka Kelinci Amigurumi             | Boneka       |    196.000 |    5 | `true`   | `true`  | `5`       | Fix          |
| 2   | Boneka Amigurumi Badut               | Boneka       |    147.000 |    4 | `true`   | `true`  | `5`       | Fix          |
| 3   | Dompet Rajut Bunga                   | Dompet       |    118.750 |    6 | `true`   | `true`  | `3`       | Fix          |
| 4   | Benang Rajut T-shirt                 | Alat & Bahan |     55.000 |   20 | `false`  | `false` | `null`    | Fix          |
| 5   | Gantungan Kunci Rajut Bunga Mini     | Aksesoris    |     10.000 |   15 | `true`   | `false` | `null`    | Sementara    |
| 6   | Gantungan Kunci Rajut Hewan Mini     | Aksesoris    |     15.000 |   12 | `true`   | `false` | `null`    | Sementara    |
| 7   | Tas Selempang Rajut                  | Tas          |    165.000 |    4 | `true`   | `true`  | `7`       | Sementara    |
| 8   | Tote Bag Rajut                       | Tas          |    185.000 |    3 | `true`   | `true`  | `7`       | Sementara    |
| 9   | Dompet Koin Rajut                    | Dompet       |     45.000 |   10 | `true`   | `true`  | `2`       | Sementara    |
| 10  | Jarum Hakpen Rajut                   | Alat & Bahan |     18.000 |   25 | `false`  | `false` | `null`    | Sementara    |
| 11  | Kain Furing Pelapis Tas              | Alat & Bahan |     25.000 |   15 | `false`  | `false` | `null`    | Sementara    |
| 12  | Peniti Penanda Rajut (Stitch Marker) | Alat & Bahan |     12.000 |   30 | `false`  | `false` | `null`    | Sementara    |

**Ketentuan Pengisian Field Baru pada 12 Produk Seed:**

- **Produk Rajut (No. 1–3, 5–9):** Isi contoh realistis untuk `bahanBenang` (mis. `"Milk Cotton 5-ply"` / `"Benang Katun Bali"` / `"Benang Poliester"`), `ukuran` (mis. `"Tinggi ±22 cm"`), dan `caraPerawatan` (mis. `"Cuci tangan dengan air dingin dan sabun lembut, jangan diperas kuat, jemur mendatar."`). Produk No. 8 (`Tote Bag Rajut`, stok `3`) sekaligus menjadi contoh nyata untuk status stok terbatas jujur (`1–3 pcs`) di katalog & PDP.
- **Alat & Bahan (No. 4, 10–12):** `isHandmade = false`, `bisaCustom = false`, `caraPerawatan = null`, sedangkan `bahanBenang`/`ukuran` opsional (mis. `"Ketebalan ±5 mm, berat ±100 gr"` untuk Benang Rajut T-shirt).
- **Foto Utama & Galeri Seed:** Untuk aset seed yang memakai URL eksternal (bukan hasil upload Supabase Storage), isi `gambarPath: null` dan `galeriPath` berisi `""` pada indeks yang sejajar dengan `galeriUrl` (atau `galeriUrl: []` dan `galeriPath: []`) agar logika auto-delete Supabase tidak mencoba menghapus file eksternal.

### D. Tarif Ongkir Awal (Pengiriman dari Kab. Kuningan, Jawa Barat)

| `kodeProvinsi` | `namaProvinsi`            | `tarifFlat` (Rp) | `estimasiHari` | Status           |
| :------------- | :------------------------ | ---------------: | :------------- | :--------------- |
| `32`           | JAWA BARAT                |           12.000 | 1-2 hari       | Sementara        |
| `31`           | DKI JAKARTA               |           15.000 | 2-3 hari       | Sementara        |
| `36`           | BANTEN                    |           16.000 | 2-3 hari       | Sementara        |
| `33`           | JAWA TENGAH               |           15.000 | 2-3 hari       | Sementara        |
| `34`           | DI YOGYAKARTA             |           17.000 | 2-3 hari       | Sementara        |
| `35`           | JAWA TIMUR                |           20.000 | 3-4 hari       | Sementara        |
| `DEFAULT`      | LUAR PULAU JAWA / LAINNYA |           35.000 | 4-7 hari       | Wajib (Fallback) |

---

## 6. Alur Migrasi Harian Tim

    # 1. Buat & jalankan migrasi pertama kali (oleh Reiza di fase pondasi)
    npx prisma migrate dev --name init_schema
    npx prisma generate
    npx prisma db seed

    # 2. Saat anggota lain menarik perubahan skema terbaru dari dev
    git pull origin dev
    npm install
    npx prisma generate
