import { prisma } from "@/lib/prisma";
import { requirePageAdmin } from "@/lib/session";
import ProductTableClient from "@/components/dashboard/ProductTableClient";
import { ambilFilter, LIMIT_PRODUK, whereProduk } from "@/components/dashboard/productUtils";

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
    // Urutan sama dengan GET /api/produk
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    skip: (page - 1) * LIMIT_PRODUK,
    take: LIMIT_PRODUK,
  });

  return { data, meta: { total, page, limit: LIMIT_PRODUK, totalPages } };
}

export default async function ProdukPage({ searchParams }) {
  await requirePageAdmin("/dashboard/produk");

  const filter = ambilFilter(await searchParams);

  // Semua kategori diambil (tanpa pagination) untuk filter dan form
  const [hasil, daftarKategori] = await Promise.all([
    getDaftarProduk(filter),
    prisma.kategori.findMany({
      orderBy: [{ urutan: "asc" }, { nama: "asc" }],
      select: { id: true, nama: true, slug: true },
    }),
  ]);

  return <ProductTableClient {...hasil} filter={filter} daftarKategori={daftarKategori} />;
}