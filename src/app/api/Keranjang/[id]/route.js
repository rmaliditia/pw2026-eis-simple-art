import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, verifyOwnership } from "@/lib/session";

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
      include: produkInclude,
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

    if (jumlah > item.produk.stok) {
      return NextResponse.json(
        {
          error: `Jumlah melebihi stok tersedia (sisa ${item.produk.stok} pcs).`,
          details: { jumlah: `Stok tersedia ${item.produk.stok} pcs` },
        },
        { status: 400 },
      );
    }

    const updatedItem = await prisma.keranjangItem.update({
      where: { id: item.id },
      data: { jumlah },
      include: produkInclude,
    });

    return NextResponse.json(
      {
        data: updatedItem,
        message: "Jumlah item keranjang diperbarui",
      },
      { status: 200 },
    );
  } catch (error) {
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
    console.error("DELETE /api/keranjang/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus item dari keranjang." },
      { status: 500 },
    );
  }
}
