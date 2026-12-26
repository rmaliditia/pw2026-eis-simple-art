import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/session";

const cartItemSelect = {
  id: true,
  userId: true,
  produkId: true,
  jumlah: true,
  pilihanWarna: true,
  catatanCustom: true,
  createdAt: true,
  updatedAt: true,
  produk: {
    select: {
      id: true,
      nama: true,
      slug: true,
      harga: true,
      stok: true,
      gambarUrl: true,
      bisaCustom: true,
      estimasiHariPo: true,
      isAktif: true,
      kategori: {
        select: {
          id: true,
          nama: true,
          slug: true,
        },
      },
    },
  },
};

export async function GET(request) {
  try {
    const { session, error } = await requireAuth(request);
    if (error) return error;

    const items = await prisma.keranjangItem.findMany({
      where: { userId: session.user.id },
      select: cartItemSelect,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      {
        data: items,
        message: "Isi keranjang berhasil dimuat",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("GET /api/keranjang error:", error);
    return NextResponse.json(
      { error: "Gagal memuat isi keranjang." },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const { session, error } = await requireAuth(request);
    if (error) return error;

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Format data permintaan tidak valid." },
        { status: 400 },
      );
    }

    const {
      produkId,
      jumlah = 1,
      pilihanWarna = "",
      catatanCustom = "",
    } = body || {};

    if (typeof produkId !== "string" || !produkId.trim()) {
      return NextResponse.json(
        {
          error: "ID produk wajib diisi.",
          details: { produkId: "ID produk tidak valid" },
        },
        { status: 400 },
      );
    }

    if (!Number.isInteger(jumlah) || jumlah < 1) {
      return NextResponse.json(
        {
          error: "Jumlah item minimal 1.",
          details: { jumlah: "Jumlah harus berupa bilangan bulat minimal 1" },
        },
        { status: 400 },
      );
    }

    if (typeof pilihanWarna !== "string") {
      return NextResponse.json(
        {
          error: "Pilihan warna tidak valid.",
          details: { pilihanWarna: "Pilihan warna harus berupa teks" },
        },
        { status: 400 },
      );
    }

    if (typeof catatanCustom !== "string") {
      return NextResponse.json(
        {
          error: "Catatan custom tidak valid.",
          details: { catatanCustom: "Catatan custom harus berupa teks" },
        },
        { status: 400 },
      );
    }

    const normalizedProdukId = produkId.trim();
    const normalizedWarna = pilihanWarna.trim();
    const normalizedCatatan = catatanCustom.trim();

    const produk = await prisma.produk.findUnique({
      where: { id: normalizedProdukId },
      select: {
        id: true,
        stok: true,
        isAktif: true,
        bisaCustom: true,
        pilihanWarna: true,
      },
    });

    if (!produk) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan." },
        { status: 404 },
      );
    }

    if (!produk.isAktif) {
      return NextResponse.json(
        { error: "Produk ini sedang tidak tersedia." },
        { status: 400 },
      );
    }

    const availableColors = Array.isArray(produk.pilihanWarna)
      ? produk.pilihanWarna
      : [];

    // Paksa pilihanWarna = "" jika produk tidak memiliki varian warna
    let finalWarna = "";
    if (availableColors.length > 0) {
      if (!normalizedWarna) {
        return NextResponse.json(
          {
            error: "Silakan pilih warna terlebih dahulu.",
            details: { pilihanWarna: "Pilihan warna wajib dipilih" },
          },
          { status: 400 },
        );
      }

      if (!availableColors.includes(normalizedWarna)) {
        return NextResponse.json(
          {
            error: "Pilihan warna tidak tersedia untuk produk ini.",
            details: { pilihanWarna: "Warna tidak ditemukan pada produk" },
          },
          { status: 400 },
        );
      }

      finalWarna = normalizedWarna;
    }

    // Aturan keras: paksa catatanCustom = "" jika produk.bisaCustom === false (termasuk Alat & Bahan)
    const finalCatatanCustom = produk.bisaCustom ? normalizedCatatan : "";

    if (finalCatatanCustom.length > 200) {
      return NextResponse.json(
        {
          error: "Catatan custom maksimal 200 karakter.",
          details: { catatanCustom: "Maksimal 200 karakter" },
        },
        { status: 400 },
      );
    }

    if (produk.stok <= 0) {
      return NextResponse.json(
        {
          error: "Stok produk sedang habis.",
          details: { jumlah: "Stok tersedia 0 pcs" },
        },
        { status: 400 },
      );
    }

    // Ambil seluruh item keranjang user untuk produk ini agar stok lintas varian ikut terhitung
    const userProdukItems = await prisma.keranjangItem.findMany({
      where: {
        userId: session.user.id,
        produkId: produk.id,
      },
      select: {
        id: true,
        jumlah: true,
        pilihanWarna: true,
        catatanCustom: true,
      },
    });

    const existingItem = userProdukItems.find(
      (item) =>
        item.pilihanWarna === finalWarna &&
        item.catatanCustom === finalCatatanCustom,
    );

    const totalExistingProdukQty = userProdukItems.reduce(
      (sum, item) => sum + item.jumlah,
      0,
    );
    const totalAfterAdd = totalExistingProdukQty + jumlah;

    if (totalAfterAdd > produk.stok) {
      const sisaBisaDitambah = Math.max(
        0,
        produk.stok - totalExistingProdukQty,
      );
      const errorMsg =
        totalExistingProdukQty > 0
          ? `Total produk ini di keranjang melebihi stok tersedia (sisa stok ${produk.stok} pcs, sudah ada ${totalExistingProdukQty} pcs di keranjang).`
          : `Jumlah melebihi stok tersedia (sisa ${produk.stok} pcs).`;

      return NextResponse.json(
        {
          error: errorMsg,
          details: {
            jumlah:
              sisaBisaDitambah > 0
                ? `Maksimal dapat menambah ${sisaBisaDitambah} pcs lagi`
                : `Stok tersedia ${produk.stok} pcs`,
          },
        },
        { status: 400 },
      );
    }

    if (existingItem) {
      const updatedItem = await prisma.keranjangItem.update({
        where: { id: existingItem.id },
        data: { jumlah: existingItem.jumlah + jumlah },
        select: cartItemSelect,
      });

      return NextResponse.json(
        {
          data: updatedItem,
          message: "Jumlah produk di keranjang diperbarui",
        },
        { status: 200 },
      );
    }

    const createdItem = await prisma.keranjangItem.create({
      data: {
        userId: session.user.id,
        produkId: produk.id,
        jumlah,
        pilihanWarna: finalWarna,
        catatanCustom: finalCatatanCustom,
      },
      select: cartItemSelect,
    });

    return NextResponse.json(
      {
        data: createdItem,
        message: "Produk berhasil ditambahkan ke keranjang",
      },
      { status: 201 },
    );
  } catch (error) {
    if (error?.code === "P2002") {
      return NextResponse.json(
        {
          error: "Permintaan sedang diproses. Silakan coba beberapa saat lagi.",
        },
        { status: 409 },
      );
    }

    console.error("POST /api/keranjang error:", error);
    return NextResponse.json(
      { error: "Gagal menambahkan produk ke keranjang." },
      { status: 500 },
    );
  }
}

export async function DELETE(request) {
  try {
    const { session, error } = await requireAuth(request);
    if (error) return error;

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Format data permintaan tidak valid." },
        { status: 400 },
      );
    }

    const { ids } = body || {};
    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        {
          error: "Pilih minimal 1 item untuk dihapus.",
          details: { ids: "Daftar ID item tidak boleh kosong" },
        },
        { status: 400 },
      );
    }

    const normalizedIds = Array.from(
      new Set(
        ids
          .filter((itemId) => typeof itemId === "string")
          .map((itemId) => itemId.trim())
          .filter(Boolean),
      ),
    );

    if (normalizedIds.length === 0 || normalizedIds.length > 100) {
      return NextResponse.json(
        {
          error: "Daftar ID item tidak valid.",
          details: { ids: "Maksimal 100 item valid dalam satu permintaan" },
        },
        { status: 400 },
      );
    }

    const existingItems = await prisma.keranjangItem.findMany({
      where: { id: { in: normalizedIds } },
      select: { id: true, userId: true },
    });

    if (existingItems.length === 0) {
      return NextResponse.json(
        { error: "Item keranjang tidak ditemukan." },
        { status: 404 },
      );
    }

    const hasForeignItem = existingItems.some(
      (item) => item.userId !== session.user.id,
    );
    if (hasForeignItem) {
      return NextResponse.json(
        { error: "Akses ditolak. Terdapat item keranjang yang bukan milikmu." },
        { status: 403 },
      );
    }

    const ownedIds = existingItems.map((item) => item.id);
    const result = await prisma.keranjangItem.deleteMany({
      where: {
        id: { in: ownedIds },
        userId: session.user.id,
      },
    });

    return NextResponse.json(
      {
        data: {
          deletedCount: result.count,
          deletedIds: ownedIds,
        },
        message: `${result.count} produk berhasil dihapus dari keranjang`,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("DELETE /api/keranjang error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus item terpilih dari keranjang." },
      { status: 500 },
    );
  }
}
