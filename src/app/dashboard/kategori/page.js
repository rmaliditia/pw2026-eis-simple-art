import { prisma } from "@/lib/prisma";
import { requirePageAdmin } from "@/lib/session";
import CategoryTableClient from "@/components/dashboard/CategoryTableClient";

export const metadata = {
  title: "Kategori Produk | Dashboard Admin Ei's Simple Art",
  description: "Kelola kategori produk di toko Ei's Simple Art.",
};

const LIMIT = 10;

// searchParams bisa berupa array jika parameter ditulis lebih dari sekali
function ambilParam(value) {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

async function getDaftarKategori({ cari, halaman }) {
  const where = cari ? { nama: { contains: cari, mode: "insensitive" } } : {};

  const [total, agregat] = await Promise.all([
    prisma.kategori.count({ where }),
    prisma.kategori.aggregate({ _max: { urutan: true } }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));
  // Jaga agar ?page=99 (atau sisa halaman setelah hapus) tidak kosong
  const page = Math.min(halaman, totalPages);

  const data = await prisma.kategori.findMany({
    where,
    orderBy: [{ urutan: "asc" }, { nama: "asc" }],
    skip: (page - 1) * LIMIT,
    take: LIMIT,
    select: {
      id: true,
      nama: true,
      slug: true,
      deskripsi: true,
      urutan: true,
      _count: { select: { produk: true } },
    },
  });

  return {
    data,
    meta: { total, page, limit: LIMIT, totalPages },
    urutanBerikutnya: (agregat._max.urutan ?? 0) + 1,
  };
}

export default async function KategoriPage({ searchParams }) {
  await requirePageAdmin("/dashboard/kategori");

  const params = await searchParams;
  const cari = ambilParam(params.cari).trim();
  const halaman = Math.max(1, Number.parseInt(ambilParam(params.page), 10) || 1);

  const hasil = await getDaftarKategori({ cari, halaman });

  return <CategoryTableClient {...hasil} cari={cari} />;
}