import { prisma } from "@/lib/prisma";
import { requirePageAdmin } from "@/lib/session";
import ProductTableClient from "@/components/dashboard/ProductTableClient";
import {
  ambilFilter,
  BATAS_STOK_MENIPIS,
  LIMIT_PRODUK,
  orderByProduk,
  whereProduk,
} from "@/components/dashboard/productUtils";

export const metadata = {
  title: "Produk & Stok | Dashboard Admin Ei's Simple Art",
  description: "Kelola produk dan stok toko Ei's Simple Art.",
};

async function getDaftarProduk(filter) {
  const where = whereProduk(filter);
  const total = await prisma.produk.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / LIMIT_PRODUK));
  // Jaga agar ?page=99 (atau sisa halaman setelah hapus) tidak kosong
  const page = Math.min(filter.page, totalPages);

  const data = await prisma.produk.findMany({
    where,
    include: { kategori: { select: { id: true, nama: true, slug: true } } },
    orderBy: orderByProduk(filter.sort),
    skip: (page - 1) * LIMIT_PRODUK,
    take: LIMIT_PRODUK,
  });

  return { data, meta: { total, page, limit: LIMIT_PRODUK, totalPages } };
}

async function getRingkasanProduk() {
  const [totalProduk, produkAktif, stokMenipis, stokHabis] = await Promise.all([
    prisma.produk.count(),
    prisma.produk.count({ where: { isAktif: true } }),
    prisma.produk.count({
      where: {
        isAktif: true,
        stok: { gte: 1, lte: BATAS_STOK_MENIPIS },
      },
    }),
    prisma.produk.count({
      where: {
        isAktif: true,
        stok: 0,
      },
    }),
  ]);

  return { totalProduk, produkAktif, stokMenipis, stokHabis };
}

// Indeks ringan tersaring kata kunci `cari` untuk hitung "Tampilkan X produk" di client
async function getIndexProduk(cari) {
  const rows = await prisma.produk.findMany({
    where: whereProduk({ cari }),
    select: {
      harga: true,
      stok: true,
      isAktif: true,
      isHandmade: true,
      bisaCustom: true,
      estimasiHariPo: true,
      kategori: { select: { slug: true } },
    },
  });

  return rows.map(({ kategori, ...item }) => ({
    ...item,
    kategoriSlug: kategori.slug,
  }));
}

export default async function ProdukPage({ searchParams }) {
  await requirePageAdmin("/dashboard/produk");

  const filter = ambilFilter(await searchParams);

  // Semua kategori & ringkasan KPI diambil di luar filter tabel agar tetap akurat
  const [hasil, daftarKategori, summary, indexProduk] = await Promise.all([
    getDaftarProduk(filter),
    prisma.kategori.findMany({
      orderBy: [{ urutan: "asc" }, { nama: "asc" }],
      select: { id: true, nama: true, slug: true },
    }),
    getRingkasanProduk(),
    getIndexProduk(filter.cari),
  ]);

  return (
    <ProductTableClient
      {...hasil}
      filter={filter}
      daftarKategori={daftarKategori}
      summary={summary}
      indexProduk={indexProduk}
    />
  );
}
