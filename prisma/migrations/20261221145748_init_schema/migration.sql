-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "StatusPesanan" AS ENUM ('MENUNGGU_PEMBAYARAN', 'LUNAS', 'DIKEMAS', 'DIKIRIM', 'SELESAI', 'DIBATALKAN', 'KADALUARSA');

-- CreateTable
CREATE TABLE "user" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "phone" TEXT,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session" (
    "id" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "token" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,

    CONSTRAINT "session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "account" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verification" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kategori" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "deskripsi" TEXT,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kategori_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "produk" (
    "id" TEXT NOT NULL,
    "kategoriId" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "harga" INTEGER NOT NULL,
    "stok" INTEGER NOT NULL DEFAULT 0,
    "gambarUrl" TEXT NOT NULL,
    "gambarPath" TEXT,
    "galeriUrl" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "galeriPath" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "isHandmade" BOOLEAN NOT NULL DEFAULT true,
    "bisaCustom" BOOLEAN NOT NULL DEFAULT false,
    "pilihanWarna" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "estimasiHariPo" INTEGER,
    "bahanBenang" TEXT,
    "ukuran" TEXT,
    "caraPerawatan" TEXT,
    "isAktif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "produk_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "keranjang_item" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "produkId" TEXT NOT NULL,
    "jumlah" INTEGER NOT NULL DEFAULT 1,
    "pilihanWarna" TEXT NOT NULL DEFAULT '',
    "catatanCustom" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "keranjang_item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tarif_ongkir" (
    "id" TEXT NOT NULL,
    "kodeProvinsi" TEXT NOT NULL,
    "namaProvinsi" TEXT NOT NULL,
    "tarifFlat" INTEGER NOT NULL,
    "estimasiHari" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tarif_ongkir_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pesanan" (
    "id" TEXT NOT NULL,
    "kodePesanan" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tarifOngkirId" TEXT,
    "namaPenerima" TEXT NOT NULL,
    "noHpPenerima" TEXT NOT NULL,
    "kodeProvinsi" TEXT NOT NULL,
    "provinsi" TEXT NOT NULL,
    "kodeKota" TEXT NOT NULL,
    "kota" TEXT NOT NULL,
    "alamatLengkap" TEXT NOT NULL,
    "catatanPembeli" TEXT,
    "subtotal" INTEGER NOT NULL,
    "ongkosKirim" INTEGER NOT NULL,
    "totalBayar" INTEGER NOT NULL,
    "status" "StatusPesanan" NOT NULL DEFAULT 'MENUNGGU_PEMBAYARAN',
    "snapToken" TEXT,
    "snapRedirectUrl" TEXT,
    "metodePembayaran" TEXT,
    "midtransTransactionId" TEXT,
    "stokDikurangi" BOOLEAN NOT NULL DEFAULT false,
    "kurir" TEXT,
    "nomorResi" TEXT,
    "paidAt" TIMESTAMP(3),
    "shippedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pesanan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "detail_pesanan" (
    "id" TEXT NOT NULL,
    "pesananId" TEXT NOT NULL,
    "produkId" TEXT,
    "namaProdukSnapshot" TEXT NOT NULL,
    "hargaSnapshot" INTEGER NOT NULL,
    "gambarUrlSnapshot" TEXT,
    "isHandmadeSnapshot" BOOLEAN NOT NULL DEFAULT true,
    "jumlah" INTEGER NOT NULL,
    "subtotalItem" INTEGER NOT NULL,
    "pilihanWarna" TEXT,
    "catatanCustom" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "detail_pesanan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "session_token_key" ON "session"("token");

-- CreateIndex
CREATE INDEX "session_userId_idx" ON "session"("userId");

-- CreateIndex
CREATE INDEX "account_userId_idx" ON "account"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "kategori_nama_key" ON "kategori"("nama");

-- CreateIndex
CREATE UNIQUE INDEX "kategori_slug_key" ON "kategori"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "produk_slug_key" ON "produk"("slug");

-- CreateIndex
CREATE INDEX "produk_kategoriId_idx" ON "produk"("kategoriId");

-- CreateIndex
CREATE INDEX "produk_isAktif_createdAt_idx" ON "produk"("isAktif", "createdAt");

-- CreateIndex
CREATE INDEX "produk_harga_idx" ON "produk"("harga");

-- CreateIndex
CREATE INDEX "keranjang_item_userId_idx" ON "keranjang_item"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "keranjang_item_userId_produkId_pilihanWarna_catatanCustom_key" ON "keranjang_item"("userId", "produkId", "pilihanWarna", "catatanCustom");

-- CreateIndex
CREATE UNIQUE INDEX "tarif_ongkir_kodeProvinsi_key" ON "tarif_ongkir"("kodeProvinsi");

-- CreateIndex
CREATE UNIQUE INDEX "pesanan_kodePesanan_key" ON "pesanan"("kodePesanan");

-- CreateIndex
CREATE UNIQUE INDEX "pesanan_midtransTransactionId_key" ON "pesanan"("midtransTransactionId");

-- CreateIndex
CREATE INDEX "pesanan_userId_createdAt_idx" ON "pesanan"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "pesanan_status_createdAt_idx" ON "pesanan"("status", "createdAt");

-- CreateIndex
CREATE INDEX "pesanan_paidAt_idx" ON "pesanan"("paidAt");

-- CreateIndex
CREATE INDEX "detail_pesanan_pesananId_idx" ON "detail_pesanan"("pesananId");

-- AddForeignKey
ALTER TABLE "session" ADD CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "account" ADD CONSTRAINT "account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "produk" ADD CONSTRAINT "produk_kategoriId_fkey" FOREIGN KEY ("kategoriId") REFERENCES "kategori"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "keranjang_item" ADD CONSTRAINT "keranjang_item_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "keranjang_item" ADD CONSTRAINT "keranjang_item_produkId_fkey" FOREIGN KEY ("produkId") REFERENCES "produk"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pesanan" ADD CONSTRAINT "pesanan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pesanan" ADD CONSTRAINT "pesanan_tarifOngkirId_fkey" FOREIGN KEY ("tarifOngkirId") REFERENCES "tarif_ongkir"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detail_pesanan" ADD CONSTRAINT "detail_pesanan_pesananId_fkey" FOREIGN KEY ("pesananId") REFERENCES "pesanan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detail_pesanan" ADD CONSTRAINT "detail_pesanan_produkId_fkey" FOREIGN KEY ("produkId") REFERENCES "produk"("id") ON DELETE SET NULL ON UPDATE CASCADE;
