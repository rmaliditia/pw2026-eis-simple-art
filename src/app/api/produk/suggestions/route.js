import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const MAX_CARI_LENGTH = 100;
const MAX_PRODUK_SUGGESTIONS = 5;

const KATEGORI_SELECT = {
  id: true,
  nama: true,
  slug: true,
};

const PRODUK_SELECT = {
  id: true,
  nama: true,
  slug: true,
  harga: true,
  gambarUrl: true,
};

function errorResponse(error, status, details) {
  return NextResponse.json(details ? { error, details } : { error }, {
    status,
  });
}

export async function GET(request) {
  try {
    const rawCari = request.nextUrl.searchParams.get("cari");
    const cari =
      typeof rawCari === "string" ? rawCari.trim().replace(/\s+/g, " ") : "";

    if (!cari) {
      return NextResponse.json(
        { data: { kategori: [], produk: [] } },
        { status: 200 },
      );
    }

    if (cari.length > MAX_CARI_LENGTH) {
      return errorResponse("Parameter pencarian tidak valid.", 400, {
        cari: `Kata kunci pencarian maksimal ${MAX_CARI_LENGTH} karakter.`,
      });
    }

    const [kategori, produk] = await Promise.all([
      prisma.kategori.findMany({
        where: {
          nama: { contains: cari, mode: "insensitive" },
        },
        select: KATEGORI_SELECT,
        orderBy: [{ urutan: "asc" }, { nama: "asc" }],
      }),
      prisma.produk.findMany({
        where: {
          isAktif: true,
          OR: [
            { nama: { contains: cari, mode: "insensitive" } },
            { deskripsi: { contains: cari, mode: "insensitive" } },
          ],
        },
        select: PRODUK_SELECT,
        orderBy: [{ createdAt: "desc" }, { nama: "asc" }],
        take: MAX_PRODUK_SUGGESTIONS,
      }),
    ]);

    return NextResponse.json({ data: { kategori, produk } }, { status: 200 });
  } catch (error) {
    console.error("GET /api/produk/suggestions:", error);
    return errorResponse(
      "Saran pencarian gagal dimuat. Silakan coba lagi.",
      500,
    );
  }
}
