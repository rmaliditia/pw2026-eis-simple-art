import OrderTableClient from "@/components/dashboard/OrderTableClient";
import {
  ambilFilterPesanan,
  LIMIT_PESANAN,
  orderByPesanan,
  wherePesanan,
} from "@/components/dashboard/orderUtils";
import { syncPendingOrders } from "@/lib/pesanan-sync";
import { prisma } from "@/lib/prisma";
import { requirePageAdmin } from "@/lib/session";

export const metadata = {
  title: "Pesanan | Dashboard Admin Ei's Simple Art",
  description: "Kelola pesanan masuk, pengemasan, dan pengiriman toko.",
};

const pesananSelect = {
  id: true,
  kodePesanan: true,
  namaPenerima: true,
  noHpPenerima: true,
  provinsi: true,
  kota: true,
  alamatLengkap: true,
  catatanPembeli: true,
  subtotal: true,
  ongkosKirim: true,
  totalBayar: true,
  status: true,
  metodePembayaran: true,
  midtransTransactionId: true,
  kurir: true,
  nomorResi: true,
  paidAt: true,
  shippedAt: true,
  completedAt: true,
  createdAt: true,
  updatedAt: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
    },
  },
  tarifOngkir: {
    select: {
      namaProvinsi: true,
      estimasiHari: true,
    },
  },
  detailPesanan: {
    select: {
      id: true,
      produkId: true,
      namaProdukSnapshot: true,
      hargaSnapshot: true,
      gambarUrlSnapshot: true,
      isHandmadeSnapshot: true,
      jumlah: true,
      subtotalItem: true,
      pilihanWarna: true,
      catatanCustom: true,
    },
    orderBy: { createdAt: "asc" },
  },
};

function serialisasiPesanan(item) {
  return {
    ...item,
    paidAt: item.paidAt ? item.paidAt.toISOString() : null,
    shippedAt: item.shippedAt ? item.shippedAt.toISOString() : null,
    completedAt: item.completedAt ? item.completedAt.toISOString() : null,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}

async function getDaftarPesanan(filter) {
  const where = wherePesanan(filter);
  const total = await prisma.pesanan.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / LIMIT_PESANAN));
  // Jaga agar ?page=99 tidak tampil kosong saat jumlah halaman menyusut
  const page = Math.min(filter.page, totalPages);

  const rows = await prisma.pesanan.findMany({
    where,
    select: pesananSelect,
    orderBy: orderByPesanan(filter.sort),
    skip: (page - 1) * LIMIT_PESANAN,
    take: LIMIT_PESANAN,
  });

  return {
    data: rows.map(serialisasiPesanan),
    meta: { total, page, limit: LIMIT_PESANAN, totalPages },
  };
}

async function getRingkasanPesanan() {
  const grup = await prisma.pesanan.groupBy({
    by: ["status"],
    _count: { _all: true },
  });

  const hitungan = {
    MENUNGGU_PEMBAYARAN: 0,
    LUNAS: 0,
    DIKEMAS: 0,
    DIKIRIM: 0,
    SELESAI: 0,
    DIBATALKAN: 0,
    KADALUARSA: 0,
  };

  let totalPesanan = 0;
  for (const row of grup) {
    const jumlah = row._count._all;
    totalPesanan += jumlah;
    if (Object.hasOwn(hitungan, row.status)) {
      hitungan[row.status] = jumlah;
    }
  }

  return {
    totalPesanan,
    menungguPembayaran: hitungan.MENUNGGU_PEMBAYARAN,
    lunas: hitungan.LUNAS,
    dikemas: hitungan.DIKEMAS,
    dikirim: hitungan.DIKIRIM,
    selesai: hitungan.SELESAI,
    dibatalkan: hitungan.DIBATALKAN,
    kadaluarsa: hitungan.KADALUARSA,
  };
}

// Indeks ringan tersaring `cari` untuk preview "Tampilkan X pesanan" di Filter Sheet
async function getIndexPesanan(cari) {
  const rows = await prisma.pesanan.findMany({
    where: wherePesanan({ cari }),
    select: {
      status: true,
      createdAt: true,
    },
  });

  return rows.map((item) => ({
    status: item.status,
    createdAt: item.createdAt.toISOString(),
  }));
}

export default async function PesananPage({ searchParams }) {
  // Jangan bungkus dalam try/catch karena redirect() bekerja via throw
  await requirePageAdmin("/dashboard/pesanan");

  try {
    await syncPendingOrders();
  } catch (syncError) {
    console.error("Sinkronisasi pesanan di dashboard gagal:", syncError);
  }

  const filter = ambilFilterPesanan(await searchParams);

  const [hasil, summary, indexPesanan] = await Promise.all([
    getDaftarPesanan(filter),
    getRingkasanPesanan(),
    getIndexPesanan(filter.cari),
  ]);

  return (
    <OrderTableClient
      {...hasil}
      filter={filter}
      summary={summary}
      indexPesanan={indexPesanan}
    />
  );
}
