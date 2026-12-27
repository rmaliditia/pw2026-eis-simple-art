import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, verifyOwnership } from "@/lib/session";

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

export async function PATCH(request, { params }) {
  try {
    const { session, error } = await requireAuth(request);
    if (error) return error;

    const { id } = await params;
    if (typeof id !== "string" || !id.trim()) {
      return NextResponse.json(
        { error: "ID item keranjang tidak valid." },
        { status: 400 },
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Format data permintaan tidak valid." },
        { status: 400 },
      );
    }

    const { jumlah } = body || {};

    if (!Number.isInteger(jumlah) || jumlah < 1) {
      return NextResponse.json(
        {
          error: "Jumlah item minimal 1.",
          details: { jumlah: "Jumlah harus berupa bilangan bulat minimal 1" },
        },
        { status: 400 },
      );
    }

    const item = await prisma.keranjangItem.findUnique({
      where: { id: id.trim() },
      select: {
        id: true,
        userId: true,
        produkId: true,
        jumlah: true,
        produk: {
          select: {
            id: true,
            stok: true,
            isAktif: true,
          },
        },
      },
    });

    if (!item) {
      return NextResponse.json(
        { error: "Item keranjang tidak ditemukan." },
        { status: 404 },
      );
    }

    const forbidden = verifyOwnership(session.user, item.userId, {
      allowAdmin: false,
      message: "Akses ditolak. Item keranjang ini bukan milikmu.",
    });
    if (forbidden) return forbidden;

    if (!item.produk || !item.produk.isAktif) {
      return NextResponse.json(
        { error: "Produk ini sedang tidak tersedia." },
        { status: 400 },
      );
    }

    if (item.produk.stok <= 0) {
      return NextResponse.json(
        {
          error: "Stok produk sedang habis.",
          details: { jumlah: "Stok tersedia 0 pcs" },
        },
        { status: 400 },
      );
    }

    // Hitung total jumlah item lain milik user untuk produk yang sama (beda warna/catatan)
    const otherItemsAggregate = await prisma.keranjangItem.aggregate({
      where: {
        userId: session.user.id,
        produkId: item.produkId,
        id: { not: item.id },
      },
      _sum: { jumlah: true },
    });

    const otherItemsQty = otherItemsAggregate._sum.jumlah ?? 0;
    const maxAllowedForItem = Math.max(0, item.produk.stok - otherItemsQty);

    if (jumlah > maxAllowedForItem) {
      const errorMsg =
        otherItemsQty > 0
          ? maxAllowedForItem <= 0
            ? `Stok produk ini (${item.produk.stok} pcs) sudah terpakai seluruhnya pada varian/catatan lain di keranjang.`
            : `Maksimal ${maxAllowedForItem} pcs untuk item ini karena ${otherItemsQty} pcs sudah ada di varian/catatan lain (stok total ${item.produk.stok} pcs).`
          : `Jumlah melebihi stok tersedia (sisa ${item.produk.stok} pcs).`;

      return NextResponse.json(
        {
          error: errorMsg,
          details: {
            jumlah: `Maksimal ${maxAllowedForItem} pcs untuk item ini`,
          },
        },
        { status: 400 },
      );
    }

    const updatedItem = await prisma.keranjangItem.update({
      where: { id: item.id },
      data: { jumlah },
      select: cartItemSelect,
    });

    return NextResponse.json(
      {
        data: updatedItem,
        message: "Jumlah item keranjang diperbarui",
      },
      { status: 200 },
    );
  } catch (error) {
    if (error?.code === "P2025") {
      return NextResponse.json(
        { error: "Item keranjang tidak ditemukan." },
        { status: 404 },
      );
    }

    console.error("PATCH /api/keranjang/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui jumlah item keranjang." },
      { status: 500 },
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { session, error } = await requireAuth(request);
    if (error) return error;

    const { id } = await params;
    if (typeof id !== "string" || !id.trim()) {
      return NextResponse.json(
        { error: "ID item keranjang tidak valid." },
        { status: 400 },
      );
    }

    const item = await prisma.keranjangItem.findUnique({
      where: { id: id.trim() },
      select: { id: true, userId: true },
    });

    if (!item) {
      return NextResponse.json(
        { error: "Item keranjang tidak ditemukan." },
        { status: 404 },
      );
    }

    const forbidden = verifyOwnership(session.user, item.userId, {
      allowAdmin: false,
      message: "Akses ditolak. Item keranjang ini bukan milikmu.",
    });
    if (forbidden) return forbidden;

    await prisma.keranjangItem.delete({
      where: { id: item.id },
    });

    return NextResponse.json(
      {
        data: { id: item.id },
        message: "Item berhasil dihapus dari keranjang",
      },
      { status: 200 },
    );
  } catch (error) {
    if (error?.code === "P2025") {
      return NextResponse.json(
        { error: "Item keranjang tidak ditemukan." },
        { status: 404 },
      );
    }

    console.error("DELETE /api/keranjang/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus item dari keranjang." },
      { status: 500 },
    );
  }
}
