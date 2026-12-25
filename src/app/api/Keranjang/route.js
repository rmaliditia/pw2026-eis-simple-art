import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/session";

const produkInclude = {
  produk: {
    include: {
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
      include: produkInclude,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ data: items }, { status: 200 });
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
      include: {
        kategori: {
          select: {
            id: true,
            nama: true,
            slug: true,
          },
        },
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

    if (Array.isArray(produk.pilihanWarna) && produk.pilihanWarna.length > 0) {
      if (!normalizedWarna) {
        return NextResponse.json(
          {
            error: "Silakan pilih warna terlebih dahulu.",
            details: { pilihanWarna: "Pilihan warna wajib dipilih" },
          },
          { status: 400 },
        );
      }

      if (!produk.pilihanWarna.includes(normalizedWarna)) {
        return NextResponse.json(
          {
            error: "Pilihan warna tidak tersedia untuk produk ini.",
            details: { pilihanWarna: "Warna tidak ditemukan pada produk" },
          },
          { status: 400 },
        );
      }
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

    const existingItem = await prisma.keranjangItem.findUnique({
      where: {
        userId_produkId_pilihanWarna_catatanCustom: {
          userId: session.user.id,
          produkId: produk.id,
          pilihanWarna: normalizedWarna,
          catatanCustom: finalCatatanCustom,
        },
      },
    });

    const jumlahTotal = existingItem ? existingItem.jumlah + jumlah : jumlah;

    if (produk.stok <= 0) {
      return NextResponse.json(
        {
          error: "Stok produk sedang habis.",
          details: { jumlah: "Stok tersedia 0 pcs" },
        },
        { status: 400 },
      );
    }

    if (jumlahTotal > produk.stok) {
      return NextResponse.json(
        {
          error: `Jumlah melebihi stok tersedia (sisa ${produk.stok} pcs).`,
          details: { jumlah: `Stok tersedia ${produk.stok} pcs` },
        },
        { status: 400 },
      );
    }

    if (existingItem) {
      const updatedItem = await prisma.keranjangItem.update({
        where: { id: existingItem.id },
        data: { jumlah: jumlahTotal },
        include: produkInclude,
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
        pilihanWarna: normalizedWarna,
        catatanCustom: finalCatatanCustom,
      },
      include: produkInclude,
    });

    return NextResponse.json(
      {
        data: createdItem,
        message: "Produk berhasil ditambahkan ke keranjang",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/keranjang error:", error);
    return NextResponse.json(
      { error: "Gagal menambahkan produk ke keranjang." },
      { status: 500 },
    );
  }
}
