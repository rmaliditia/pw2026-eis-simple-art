import { BATAS_STOK_MENIPIS } from "@/components/dashboard/productUtils";
import { syncPendingOrders } from "@/lib/pesanan-sync";
import { prisma } from "@/lib/prisma";

const BATAS_PESANAN_TERBARU = 5;
const BATAS_PRODUK_TERLARIS = 5;
const BATAS_PERLU_RESTOK = 5;
const JUMLAH_HARI_TREN = 30;
const SATU_HARI = 24 * 60 * 60 * 1000;
const SELISIH_WIB = 7 * 60 * 60 * 1000; // WIB = UTC+7, tanpa DST

// Omzet & analitik penjualan hanya menghitung pesanan yang sudah dibayar
const STATUS_PENDAPATAN = ["LUNAS", "DIKEMAS", "DIKIRIM", "SELESAI"];

// Tanpa alamat lengkap, nomor HP, dan token pembayaran: ringkasan tidak membutuhkannya
const PESANAN_TERBARU_SELECT = {
  id: true,
  kodePesanan: true,
  namaPenerima: true,
  kota: true,
  provinsi: true,
  status: true,
  subtotal: true,
  totalBayar: true,
  createdAt: true,
  detailPesanan: {
    select: {
      id: true,
      namaProdukSnapshot: true,
      jumlah: true,
      catatanCustom: true,
    },
    orderBy: { createdAt: "asc" },
  },
};

// Nomor hari menurut kalender WIB agar pesanan dini hari tidak masuk tanggal kemarin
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

// Bandingkan 30 hari terakhir dengan 30 hari sebelumnya untuk KPI analitik
function susunKartu(pesanan, pelanggan, hariPertama) {
  const pendapatan = { sekarang: 0, sebelumnya: 0 };
  const produkTerjual = { sekarang: 0, sebelumnya: 0 };
  const jumlahPesanan = { sekarang: 0, sebelumnya: 0 };

  for (const { paidAt, createdAt, subtotal, detailPesanan } of pesanan) {
    const periode =
      hariWib(paidAt ?? createdAt) >= hariPertama ? "sekarang" : "sebelumnya";
    pendapatan[periode] += subtotal;
    jumlahPesanan[periode] += 1;
    produkTerjual[periode] += detailPesanan.reduce(
      (total, item) => total + item.jumlah,
      0,
    );
  }

  const rataSekarang =
    jumlahPesanan.sekarang > 0
      ? Math.round(pendapatan.sekarang / jumlahPesanan.sekarang)
      : 0;
  const rataSebelumnya =
    jumlahPesanan.sebelumnya > 0
      ? Math.round(pendapatan.sebelumnya / jumlahPesanan.sebelumnya)
      : 0;

  return {
    pendapatan,
    produkTerjual,
    rataRataPesanan: {
      sekarang: rataSekarang,
      sebelumnya: rataSebelumnya,
      jumlahPesananSekarang: jumlahPesanan.sekarang,
      jumlahPesananSebelumnya: jumlahPesanan.sebelumnya,
    },
    pelanggan,
  };
}

function ringkasPesananTerbaru(daftar) {
  return daftar.map(({ detailPesanan, ...item }) => {
    const adaCustom = detailPesanan.some(
      (detail) => Boolean(detail.catatanCustom?.trim()),
    );
    return {
      ...item,
      adaCustom,
      detailPesanan: detailPesanan.map(({ id, namaProdukSnapshot, jumlah }) => ({
        id,
        namaProdukSnapshot,
        jumlah,
      })),
    };
  });
}

// Susun 5 produk terlaris sekaligus agregasi omzet & item per kategori
async function susunPerformaProdukDanKategori(penjualanProduk, daftarKategori) {
  const petaKategori = new Map(
    daftarKategori.map((kat) => [
      kat.id,
      {
        id: kat.id,
        nama: kat.nama,
        slug: kat.slug,
        urutan: kat.urutan,
        jumlahTerjual: 0,
        totalPenjualan: 0,
      },
    ]),
  );

  if (penjualanProduk.length === 0) {
    return {
      produkTerlaris: [],
      penjualanPerKategori: [...petaKategori.values()].map(
        ({ urutan: _urutan, ...kat }) => kat,
      ),
    };
  }

  const daftarProduk = await prisma.produk.findMany({
    where: { id: { in: penjualanProduk.map((item) => item.produkId) } },
    select: {
      id: true,
      nama: true,
      gambarUrl: true,
      stok: true,
      kategoriId: true,
    },
  });
  const produkById = new Map(daftarProduk.map((item) => [item.id, item]));

  const terjualLengkap = [];

  for (const { produkId, _sum } of penjualanProduk) {
    const produk = produkById.get(produkId);
    if (!produk) continue;

    const jumlahTerjual = _sum.jumlah ?? 0;
    const totalPenjualan = _sum.subtotalItem ?? 0;

    terjualLengkap.push({
      id: produk.id,
      nama: produk.nama,
      gambarUrl: produk.gambarUrl,
      stok: produk.stok,
      jumlahTerjual,
      totalPenjualan,
    });

    const kat = petaKategori.get(produk.kategoriId);
    if (kat) {
      kat.jumlahTerjual += jumlahTerjual;
      kat.totalPenjualan += totalPenjualan;
    }
  }

  const produkTerlaris = terjualLengkap
    .sort(
      (a, b) =>
        b.jumlahTerjual - a.jumlahTerjual ||
        b.totalPenjualan - a.totalPenjualan ||
        a.nama.localeCompare(b.nama, "id"),
    )
    .slice(0, BATAS_PRODUK_TERLARIS);

  const penjualanPerKategori = [...petaKategori.values()]
    .sort(
      (a, b) =>
        b.totalPenjualan - a.totalPenjualan ||
        b.jumlahTerjual - a.jumlahTerjual ||
        a.urutan - b.urutan ||
        a.nama.localeCompare(b.nama, "id"),
    )
    .map(({ urutan: _urutan, ...kat }) => kat);

  return { produkTerlaris, penjualanPerKategori };
}

/**
 * Data ringkasan dashboard, dipakai bersama oleh halaman /dashboard
 * dan GET /api/dashboard/ringkasan.
 *
 * Fungsi ini TIDAK mengecek sesi. Panggil hanya setelah
 * requirePageAdmin() (halaman) atau requireAdmin() (API).
 * Error database utama sengaja tidak ditangkap agar ditangani pemanggil.
 */
export async function getRingkasanDashboard() {
  // Sinkronkan pesanan kedaluwarsa sebelum menghitung ringkasan (non-blocking)
  try {
    await syncPendingOrders();
  } catch (syncError) {
    console.error("Sinkronisasi pesanan di ringkasan dashboard gagal:", syncError);
  }

  const hariPertama = hariWib(new Date()) - (JUMLAH_HARI_TREN - 1);
  const awalTren = new Date(hariPertama * SATU_HARI - SELISIH_WIB);
  const awalPembanding = new Date(
    awalTren.getTime() - JUMLAH_HARI_TREN * SATU_HARI,
  );

  // Array transaction: query berjalan berurutan di satu koneksi (pool production max: 1)
  const [
    pesananTerbaruMentah,
    pesananTren,
    jumlahPerStatus,
    totalPelanggan,
    pelangganBaru30Hari,
    pelangganBertransaksi,
    daftarKategori,
    penjualanProduk,
    produkPerluRestok,
    totalPerluRestok,
    totalStokHabis,
  ] = await prisma.$transaction([
    prisma.pesanan.findMany({
      select: PESANAN_TERBARU_SELECT,
      orderBy: { createdAt: "desc" },
      take: BATAS_PESANAN_TERBARU,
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
    prisma.user.count({ where: { role: "USER" } }),
    prisma.user.count({
      where: { role: "USER", createdAt: { gte: awalTren } },
    }),
    prisma.user.count({
      where: {
        role: "USER",
        pesanan: { some: { status: { in: STATUS_PENDAPATAN } } },
      },
    }),
    prisma.kategori.findMany({
      orderBy: [{ urutan: "asc" }, { nama: "asc" }],
      select: { id: true, nama: true, slug: true, urutan: true },
    }),
    // Produk yang sudah dihapus (produkId null) tidak ikut dihitung
    prisma.detailPesanan.groupBy({
      by: ["produkId"],
      where: {
        produkId: { not: null },
        pesanan: { status: { in: STATUS_PENDAPATAN } },
      },
      _sum: { jumlah: true, subtotalItem: true },
    }),
    prisma.produk.findMany({
      where: {
        isAktif: true,
        stok: { lte: BATAS_STOK_MENIPIS },
      },
      orderBy: [{ stok: "asc" }, { updatedAt: "desc" }, { nama: "asc" }],
      take: BATAS_PERLU_RESTOK,
      select: {
        id: true,
        nama: true,
        gambarUrl: true,
        stok: true,
        bisaCustom: true,
        estimasiHariPo: true,
        kategori: { select: { nama: true, slug: true } },
      },
    }),
    prisma.produk.count({
      where: {
        isAktif: true,
        stok: { lte: BATAS_STOK_MENIPIS },
      },
    }),
    prisma.produk.count({
      where: {
        isAktif: true,
        stok: 0,
      },
    }),
  ]);

  const { produkTerlaris, penjualanPerKategori } =
    await susunPerformaProdukDanKategori(penjualanProduk, daftarKategori);

  return {
    kartu: susunKartu(
      pesananTren,
      {
        total: totalPelanggan,
        baru30Hari: pelangganBaru30Hari,
        sudahBertransaksi: pelangganBertransaksi,
      },
      hariPertama,
    ),
    tren: susunTren(pesananTren, hariPertama),
    statusPesanan: Object.fromEntries(
      jumlahPerStatus.map(({ status, _count }) => [status, _count._all]),
    ),
    pesananTerbaru: ringkasPesananTerbaru(pesananTerbaruMentah),
    produkTerlaris,
    penjualanPerKategori,
    stokPerluPerhatian: {
      total: totalPerluRestok,
      habis: totalStokHabis,
      menipis: Math.max(0, totalPerluRestok - totalStokHabis),
      items: produkPerluRestok,
    },
  };
}