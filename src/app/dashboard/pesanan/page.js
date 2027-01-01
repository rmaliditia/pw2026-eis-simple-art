import { prisma } from "@/lib/prisma";
import { requirePageAdmin } from "@/lib/session";
import PesananTableClient from "@/components/dashboard/PesananTableClient";

export const metadata = {
  title: "Manajemen Pesanan | Dashboard Admin Ei's Simple Art",
  description:
    "Pantau pesanan masuk, detail custom, status pengiriman, dan nomor resi Ei's Simple Art.",
};

const LIMIT_PESANAN = 10;

const VALID_STATUS = new Set([
  "MENUNGGU_PEMBAYARAN",
  "LUNAS",
  "DIKEMAS",
  "DIKIRIM",
  "SELESAI",
  "DIBATALKAN",
  "KADALUARSA",
]);

function ambilFilter(searchParams = {}) {
  const cari = String(searchParams?.cari ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 100);

  const rawStatus = String(searchParams?.status ?? "")
    .trim()
    .toUpperCase();
  const status = VALID_STATUS.has(rawStatus) ? rawStatus : "";

  const rawPage = Number.parseInt(searchParams?.page ?? "1", 10);
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  return { cari, status, page };
}

function wherePesanan(filter) {
  const where = {};

  if (filter.status) {
    where.status = filter.status;
  }

  if (filter.cari) {
    where.OR = [
      { kodePesanan: { contains: filter.cari, mode: "insensitive" } },
      { namaPenerima: { contains: filter.cari, mode: "insensitive" } },
    ];
  }

  return where;
}

async function getRingkasanPesanan() {
  const [
    totalPesanan,
    perluDiproses,
    dalamPengiriman,
    menungguPembayaran,
  ] = await Promise.all([
    prisma.pesanan.count(),
    prisma.pesanan.count({
      where: { status: { in: ["LUNAS", "DIKEMAS"] } },
    }),
    prisma.pesanan.count({
      where: { status: "DIKIRIM" },
    }),
    prisma.pesanan.count({
      where: { status: "MENUNGGU_PEMBAYARAN" },
    }),
  ]);

  return {
    totalPesanan,
    perluDiproses,
    dalamPengiriman,
    menungguPembayaran,
  };
}

async function getDaftarPesanan(filter) {
  const where = wherePesanan(filter);
  const total = await prisma.pesanan.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / LIMIT_PESANAN));
  const page = Math.min(filter.page, totalPages);

  const data = await prisma.pesanan.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * LIMIT_PESANAN,
    take: LIMIT_PESANAN,
    select: {
      id: true,
      kodePesanan: true,
      userId: true,
      namaPenerima: true,
      noHpPenerima: true,
      kodeProvinsi: true,
      provinsi: true,
      kodeKota: true,
      kota: true,
      alamatLengkap: true,
      catatanPembeli: true,
      subtotal: true,
      ongkosKirim: true,
      totalBayar: true,
      status: true,
      metodePembayaran: true,
      kurir: true,
      nomorResi: true,
      paidAt: true,
      shippedAt: true,
      completedAt: true,
      createdAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
        },
      },
      detailPesanan: {
        orderBy: { createdAt: "asc" },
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
      },
    },
  });

  return {
    data,
    meta: {
      total,
      page,
      limit: LIMIT_PESANAN,
      totalPages,
    },
  };
}

export default async function PesananAdminPage({ searchParams }) {
  await requirePageAdmin("/dashboard/pesanan");

  const filter = ambilFilter(await searchParams);
  const [hasil, summary] = await Promise.all([
    getDaftarPesanan(filter),
    getRingkasanPesanan(),
  ]);

  return (
    <PesananTableClient
      {...hasil}
      filter={filter}
      summary={summary}
    />
  );
}
