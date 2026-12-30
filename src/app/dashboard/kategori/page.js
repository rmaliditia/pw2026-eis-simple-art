import CategoryTableClient from "@/components/dashboard/CategoryTableClient";
import {
  buildKategoriOrderBy,
  buildKategoriWhere,
  parseSortKategori,
  parseStatusFilter,
} from "@/components/dashboard/categoryUtils";
import { prisma } from "@/lib/prisma";
import { requirePageAdmin } from "@/lib/session";

export const metadata = {
  title: "Kategori Produk | Dashboard Admin Ei's Simple Art",
  description: "Kelola kategori produk di toko Ei's Simple Art.",
};

const LIMIT = 10;

// searchParams bisa berupa array jika parameter ditulis lebih dari sekali
function ambilParam(value) {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function hitungRingkasanKategori(semuaKategori) {
  let totalProduk = 0;
  let kategoriTerisi = 0;
  let kategoriKosong = 0;
  let maxUrutan = 0;
  let kategoriTerbanyak = null;

  for (const item of semuaKategori) {
    const jumlahProduk = item._count.produk;
    totalProduk += jumlahProduk;

    if (jumlahProduk > 0) {
      kategoriTerisi += 1;
      if (
        !kategoriTerbanyak ||
        jumlahProduk > kategoriTerbanyak.jumlahProduk
      ) {
        kategoriTerbanyak = { nama: item.nama, jumlahProduk };
      }
    } else {
      kategoriKosong += 1;
    }

    if (item.urutan > maxUrutan) {
      maxUrutan = item.urutan;
    }
  }

  return {
    summary: {
      totalKategori: semuaKategori.length,
      totalProduk,
      kategoriTerisi,
      kategoriKosong,
      kategoriTerbanyak,
    },
    urutanBerikutnya: maxUrutan + 1,
  };
}

async function getDaftarKategori({ cari, status, sort, halaman }) {
  const where = buildKategoriWhere({ cari, status });
  const orderBy = buildKategoriOrderBy(sort);

  const [total, semuaKategori] = await Promise.all([
    prisma.kategori.count({ where }),
    prisma.kategori.findMany({
      orderBy: [{ urutan: "asc" }, { nama: "asc" }],
      select: {
        nama: true,
        urutan: true,
        _count: { select: { produk: true } },
      },
    }),
  ]);

  const { summary, urutanBerikutnya } = hitungRingkasanKategori(semuaKategori);
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));
  // Jaga agar ?page=99 (atau sisa halaman setelah hapus) tidak kosong
  const page = Math.min(halaman, totalPages);

  const data = await prisma.kategori.findMany({
    where,
    orderBy,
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
    summary,
    urutanBerikutnya,
  };
}

export default async function KategoriPage({ searchParams }) {
  await requirePageAdmin("/dashboard/kategori");

  const params = await searchParams;
  const cari = ambilParam(params.cari).trim();
  const status = parseStatusFilter(ambilParam(params.status));
  const sort = parseSortKategori(ambilParam(params.sort));
  const halaman = Math.max(1, Number.parseInt(ambilParam(params.page), 10) || 1);

  const hasil = await getDaftarKategori({ cari, status, sort, halaman });

  return (
    <CategoryTableClient
      {...hasil}
      cari={cari}
      status={status}
      sort={sort}
    />
  );
}