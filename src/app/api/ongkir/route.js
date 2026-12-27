import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const KODE_PROVINSI_REGEX = /^[A-Z0-9_-]{1,20}$/;

const tarifSelect = {
  id: true,
  kodeProvinsi: true,
  namaProvinsi: true,
  tarifFlat: true,
  estimasiHari: true,
};

export async function GET(request) {
  try {
    const rawKode = request.nextUrl.searchParams.get("kodeProvinsi");

    if (typeof rawKode !== "string" || !rawKode.trim()) {
      return NextResponse.json(
        {
          error: "Kode provinsi wajib diisi.",
          details: { kodeProvinsi: "Parameter kodeProvinsi wajib diisi" },
        },
        { status: 400 },
      );
    }

    const kodeProvinsi = rawKode.trim().toUpperCase();

    if (!KODE_PROVINSI_REGEX.test(kodeProvinsi)) {
      return NextResponse.json(
        {
          error: "Format kode provinsi tidak valid.",
          details: {
            kodeProvinsi:
              "Kode provinsi hanya boleh berisi huruf, angka, '-', atau '_' (maksimal 20 karakter)",
          },
        },
        { status: 400 },
      );
    }

    let tarif = await prisma.tarifOngkir.findUnique({
      where: { kodeProvinsi },
      select: tarifSelect,
    });

    if (!tarif && kodeProvinsi !== "DEFAULT") {
      tarif = await prisma.tarifOngkir.findUnique({
        where: { kodeProvinsi: "DEFAULT" },
        select: tarifSelect,
      });
    }

    if (!tarif) {
      return NextResponse.json(
        { error: "Tarif ongkir belum tersedia." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        data: tarif,
        message: "Tarif ongkir berhasil dimuat",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("GET /api/ongkir error:", error);
    return NextResponse.json(
      { error: "Gagal memuat tarif ongkir." },
      { status: 500 },
    );
  }
}
