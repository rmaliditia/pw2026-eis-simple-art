import { prisma } from "@/lib/prisma";

const BATAS_PESANAN_TERBARU = 5;
const BATAS_PRODUK_TERLARIS = 5;
const KODE_ONGKIR_FALLBACK = "DEFAULT";
const JUMLAH_HARI_TREN = 30;
const SATU_HARI = 24 * 60 * 60 * 1000;
const SELISIH_WIB = 7 * 60 * 60 * 1000; // WIB = UTC+7, tanpa DST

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

// Nomor hari menurut kalender WIB, agar pesanan dini hari tidak masuk tanggal kemarin
const hariWib = (waktu) =>
  Math.floor((waktu.getTime() + SELISIH_WIB) / SATU_HARI);

function susunTren(pesanan, hariPertama) {
  const tren = Array.from({ length: JUMLAH_HARI_TREN }, (_, i) => ({
    tanggal: new Date((hariPertama + i) * SATU_HARI).toISOString().slice(0, 10),
    pendapatan: 0,
    jumlahPesanan: 0,
  }));

  for (const { paidAt, createdAt, subtotal } of pesanan) {
    const hari = tren[hariWib(paidAt ?? createdAt) - hariPertama];
    if (!hari) continue;
    hari.pendapatan += subtotal;
    hari.jumlahPesanan += 1;
  }

  return tren;
}

// Bandingkan 30 hari terakhir dengan 30 hari sebelumnya, serta hitung per status
function susunKartu(pesanan, perStatus, hariPertama) {
  const pendapatan = { sekarang: 0, sebelumnya: 0 };
  const produkTerjual = { sekarang: 0, sebelumnya: 0 };

  for (const { paidAt, createdAt, subtotal, detailPesanan } of pesanan) {
    const periode =
      hariWib(paidAt ?? createdAt) >= hariPertama ? "sekarang" : "sebelumnya";
    pendapatan[periode] += subtotal;
    produkTerjual[periode] += detailPesanan.reduce(
      (total, item) => total + item.jumlah,
      0,
    );
  }

  const cari = (status) => perStatus.find((item) => item.status === status);
  const jumlah = (status) => cari(status)?._count._all ?? 0;

  return {
    pendapatan,
    produkTerjual,
    perluDiproses: { lunas: jumlah("LUNAS"), dikemas: jumlah("DIKEMAS") },
    menungguPembayaran: {
      jumlah: jumlah("MENUNGGU_PEMBAYARAN"),
      nominal: cari("MENUNGGU_PEMBAYARAN")?._sum.totalBayar ?? 0,
    },
  };
}

// Tambahkan nama, foto, dan stok terkini tanpa mengubah urutan penjualan
async function lengkapiProduk(penjualan) {
  if (penjualan.length === 0) return [];

  const daftar = await prisma.produk.findMany({
    where: { id: { in: penjualan.map((item) => item.produkId) } },
    select: { id: true, nama: true, gambarUrl: true, stok: true },
  });
  const produkById = new Map(daftar.map((item) => [item.id, item]));

  return penjualan.flatMap(({ produkId, _sum }) => {
    const produk = produkById.get(produkId);
    if (!produk) return [];
    return {
      ...produk,
      jumlahTerjual: _sum.jumlah ?? 0,
      totalPenjualan: _sum.subtotalItem ?? 0,
    };
  });
}

/**
 * Data ringkasan dashboard, dipakai bersama oleh halaman /dashboard
 * dan GET /api/dashboard/ringkasan.
 *
 * Fungsi ini TIDAK mengecek sesi. Panggil hanya setelah
 * requirePageAdmin() (halaman) atau requireAdmin() (API).
 * Error database sengaja tidak ditangkap agar ditangani pemanggil.
 */
export async function getRingkasanDashboard() {
  const hariPertama = hariWib(new Date()) - (JUMLAH_HARI_TREN - 1);
  const awalTren = new Date(hariPertama * SATU_HARI - SELISIH_WIB);
  const awalPembanding = new Date(
    awalTren.getTime() - JUMLAH_HARI_TREN * SATU_HARI,
  );

  // Array transaction: query berjalan berurutan di satu koneksi (pool production max: 1)
  const [
    totalProdukAktif,
    totalKategori,
    pesananPerluDiproses,
    pendapatan,
    pesananTerbaru,
    totalSemuaProduk,
    tarifFallback,
    penjualanProduk,
    pesananTren,
    jumlahPerStatus,
    ringkasanStatus,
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
    // Produk yang sudah dihapus (produkId null) tidak ikut dihitung
    prisma.detailPesanan.groupBy({
      by: ["produkId"],
      where: {
        produkId: { not: null },
        pesanan: { status: { in: STATUS_PENDAPATAN } },
      },
      _sum: { jumlah: true, subtotalItem: true },
      orderBy: [{ _sum: { jumlah: "desc" } }, { produkId: "asc" }],
      take: BATAS_PRODUK_TERLARIS,
    }),
    // Tanggal bayar dipakai; createdAt hanya cadangan bila paidAt kosong
    prisma.pesanan.findMany({
      where: {
        status: { in: STATUS_PENDAPATAN },
        OR: [
          { paidAt: { gte: awalPembanding } },
          { paidAt: null, createdAt: { gte: awalPembanding } },
        ],
      },
      select: {
        paidAt: true,
        createdAt: true,
        subtotal: true,
        detailPesanan: { select: { jumlah: true } },
      },
    }),
    prisma.pesanan.groupBy({
      by: ["status"],
      where: { createdAt: { gte: awalTren } },
      _count: { _all: true },
      orderBy: { status: "asc" },
    }),
    // Semua waktu: dipakai kartu "Perlu Diproses" dan "Menunggu Pembayaran"
    prisma.pesanan.groupBy({
      by: ["status"],
      _count: { _all: true },
      _sum: { totalBayar: true },
      orderBy: { status: "asc" },
    }),
  ]);

  const produkTerlaris = await lengkapiProduk(penjualanProduk);

  return {
    kpi: {
      totalProdukAktif,
      totalKategori,
      pesananPerluDiproses,
      // _sum bernilai null jika belum ada pesanan yang cocok
      totalPendapatan: pendapatan._sum.subtotal ?? 0,
    },
    kartu: susunKartu(pesananTren, ringkasanStatus, hariPertama),
    pesananTerbaru,
    produkTerlaris,
    tren: susunTren(pesananTren, hariPertama),
    statusPesanan: Object.fromEntries(
      jumlahPerStatus.map(({ status, _count }) => [status, _count._all]),
    ),
    // Langkah "Cek Info Usaha/WA" dan "Bagikan Tautan Toko" disimpan di localStorage
    checklist: {
      akunAdminAktif: true,
      kategoriDiatur: totalKategori > 0,
      produkDiunggah: totalSemuaProduk > 0,
      tarifOngkirSiap: Boolean(tarifFallback),
    },
  };
}