import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

const BATAS_PESANAN_TERBARU = 5;
const KODE_ONGKIR_FALLBACK = "DEFAULT";

// PRD Bagian 3C: pesanan sudah dibayar dan menunggu dikemas/dikirim
const STATUS_PERLU_DIPROSES = ["LUNAS", "DIKEMAS"];
// PRD Bagian 3C: omzet hanya dari pesanan yang sudah dibayar
const STATUS_PENDAPATAN = ["LUNAS", "DIKEMAS", "DIKIRIM", "SELESAI"];

// Tanpa alamat, nomor HP, dan token pembayaran: ringkasan tidak membutuhkannya
const PESANAN_TERBARU_SELECT = {
  id: true,
  kodePesanan: true,
  namaPenerima: true,
  status: true,
  subtotal: true,
  totalBayar: true,
  createdAt: true,
  detailPesanan: {
    select: {
      id: true,
      namaProdukSnapshot: true,
      jumlah: true,
    },
    orderBy: { createdAt: "asc" },
  },
};

export async function GET(request) {
  try {
    const { error: authError } = await requireAdmin(request);
    if (authError) return authError;

    // Array transaction: query berjalan berurutan di satu koneksi (pool production max: 1)
    const [
      totalProdukAktif,
      totalKategori,
      pesananPerluDiproses,
      pendapatan,
      pesananTerbaru,
      totalSemuaProduk,
      tarifFallback,
    ] = await prisma.$transaction([
      prisma.produk.count({ where: { isAktif: true } }),
      prisma.kategori.count(),
      prisma.pesanan.count({
        where: { status: { in: STATUS_PERLU_DIPROSES } },
      }),
      prisma.pesanan.aggregate({
        _sum: { subtotal: true },
        where: { status: { in: STATUS_PENDAPATAN } },
      }),
      prisma.pesanan.findMany({
        select: PESANAN_TERBARU_SELECT,
        orderBy: { createdAt: "desc" },
        take: BATAS_PESANAN_TERBARU,
      }),
      // Termasuk produk nonaktif, untuk langkah "Unggah Produk Pertama"
      prisma.produk.count(),
      prisma.tarifOngkir.findUnique({
        where: { kodeProvinsi: KODE_ONGKIR_FALLBACK },
        select: { id: true },
      }),
    ]);

    return NextResponse.json({
      data: {
        kpi: {
          totalProdukAktif,
          totalKategori,
          pesananPerluDiproses,
          // _sum bernilai null jika belum ada pesanan yang cocok
          totalPendapatan: pendapatan._sum.subtotal ?? 0,
        },
        pesananTerbaru,
        // Langkah "Cek Info Usaha/WA" dan "Bagikan Tautan Toko" disimpan di localStorage
        checklist: {
          akunAdminAktif: true,
          kategoriDiatur: totalKategori > 0,
          produkDiunggah: totalSemuaProduk > 0,
          tarifOngkirSiap: Boolean(tarifFallback),
        },
      },
      message: "Ringkasan dashboard berhasil dimuat",
    });
  } catch (error) {
    console.error("GET /api/dashboard/ringkasan:", error);
    return NextResponse.json(
      { error: "Ringkasan dashboard gagal dimuat. Silakan coba lagi." },
      { status: 500 },
    );
  }
}