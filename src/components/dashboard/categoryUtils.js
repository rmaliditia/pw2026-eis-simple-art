// Konstanta & helper bersama untuk halaman dan API Kategori

// Target sentuh minimal 44px + outline fokus yang jelas (menimpa outline-none bawaan Button)
export const CONTROL =
  "min-h-11 min-w-11 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// Slug ini menentukan aturan Alat & Bahan (isHandmade & bisaCustom = false)
export const SLUG_TERKUNCI = "alat-dan-bahan";

export const LIMIT_KATEGORI = 10;
export const MAX_NAMA_KATEGORI = 50;
export const MAX_SLUG_KATEGORI = MAX_NAMA_KATEGORI * 2;
export const MAX_DESKRIPSI_KATEGORI = 500;
export const MAX_URUTAN_KATEGORI = 2147483647;

export const DEFAULT_STATUS_FILTER = "semua";
export const DEFAULT_SORT = "urutan_asc";

export const STATUS_FILTER_OPTIONS = [
  {
    value: "semua",
    label: "Semua Kategori",
    shortLabel: "Semua",
    desc: "Tampilkan seluruh kategori di katalog toko",
  },
  {
    value: "terisi",
    label: "Terisi Produk",
    shortLabel: "Terisi",
    desc: "Kategori yang sudah memiliki minimal 1 produk",
  },
  {
    value: "kosong",
    label: "Kosong",
    shortLabel: "Kosong",
    desc: "Kategori tanpa produk yang aman dihapus atau diisi",
  },
];

export const SORT_OPTIONS = [
  {
    value: "urutan_asc",
    label: "Urutan Tampil (1–9)",
    desc: "Prioritas tampil di navigasi katalog dari kecil ke besar",
  },
  {
    value: "urutan_desc",
    label: "Urutan Terbalik (9–1)",
    desc: "Prioritas tampil dari angka urutan besar ke kecil",
  },
  {
    value: "produk_desc",
    label: "Produk Terbanyak",
    desc: "Kategori dengan koleksi produk terbanyak tampil lebih dulu",
  },
  {
    value: "nama_asc",
    label: "Nama (A–Z)",
    desc: "Urutkan berdasarkan abjad nama kategori",
  },
  {
    value: "terbaru",
    label: "Terbaru Ditambahkan",
    desc: "Kategori yang paling baru dibuat tampil di atas",
  },
];

const VALID_STATUS = new Set(STATUS_FILTER_OPTIONS.map((item) => item.value));
const VALID_SORT = new Set(SORT_OPTIONS.map((item) => item.value));

export function parseStatusFilter(value) {
  return VALID_STATUS.has(value) ? value : DEFAULT_STATUS_FILTER;
}

export function parseSortKategori(value) {
  return VALID_SORT.has(value) ? value : DEFAULT_SORT;
}

export function labelUrutanKategori(sort = DEFAULT_SORT) {
  const valid = parseSortKategori(sort);
  return (
    SORT_OPTIONS.find((item) => item.value === valid)?.label ??
    SORT_OPTIONS[0].label
  );
}

export function hitungFilterKategoriAktif(status = DEFAULT_STATUS_FILTER) {
  return parseStatusFilter(status) !== DEFAULT_STATUS_FILTER ? 1 : 0;
}

export function jumlahStatusKategori(summary, status = DEFAULT_STATUS_FILTER) {
  const valid = parseStatusFilter(status);
  if (valid === "terisi") return summary?.kategoriTerisi ?? 0;
  if (valid === "kosong") return summary?.kategoriKosong ?? 0;
  return summary?.totalKategori ?? 0;
}

export function buildKategoriWhere({
  cari = "",
  status = DEFAULT_STATUS_FILTER,
} = {}) {
  const where = {};
  const keyword = typeof cari === "string" ? cari.trim() : "";

  if (keyword) {
    where.OR = [
      { nama: { contains: keyword, mode: "insensitive" } },
      { slug: { contains: keyword, mode: "insensitive" } },
    ];
  }

  if (status === "terisi") {
    where.produk = { some: {} };
  } else if (status === "kosong") {
    where.produk = { none: {} };
  }

  return where;
}

export function buildKategoriOrderBy(sort = DEFAULT_SORT) {
  switch (sort) {
    case "urutan_desc":
      return [{ urutan: "desc" }, { nama: "asc" }];
    case "produk_desc":
      return [
        { produk: { _count: "desc" } },
        { urutan: "asc" },
        { nama: "asc" },
      ];
    case "nama_asc":
      return [{ nama: "asc" }, { urutan: "asc" }];
    case "terbaru":
      return [{ createdAt: "desc" }, { nama: "asc" }];
    default:
      return [{ urutan: "asc" }, { nama: "asc" }];
  }
}

export function buatSlug(nama) {
  return nama
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " dan ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function hrefKategori({
  cari = "",
  status = DEFAULT_STATUS_FILTER,
  sort = DEFAULT_SORT,
  page = 1,
} = {}) {
  const params = new URLSearchParams();
  const keyword = typeof cari === "string" ? cari.trim() : "";
  const statusValid = parseStatusFilter(status);
  const sortValid = parseSortKategori(sort);

  if (keyword) params.set("cari", keyword);
  if (statusValid !== DEFAULT_STATUS_FILTER) params.set("status", statusValid);
  if (sortValid !== DEFAULT_SORT) params.set("sort", sortValid);
  if (page > 1) params.set("page", String(page));

  const query = params.toString();
  return query ? `/dashboard/kategori?${query}` : "/dashboard/kategori";
}

function teksDetail(details) {
  if (!details) return "";
  const daftar =
    typeof details === "string" ? [details] : Object.values(details);
  return daftar
    .flat()
    .map((item) => (typeof item === "string" ? item : item?.message))
    .filter(Boolean)
    .join(" ");
}

export async function kirimKategori(url, method, body) {
  let response;
  try {
    response = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Koneksi terputus. Periksa internetmu lalu coba lagi.");
  }

  const hasil = await response.json().catch(() => ({}));
  if (!response.ok) {
    const ringkas = typeof hasil.error === "string" ? hasil.error : "";
    const detailTeks = teksDetail(hasil.details);
    const pesan = [ringkas, detailTeks].filter(Boolean).join(" ");
    const err = new Error(
      pesan || "Permintaan gagal. Coba lagi sebentar lagi.",
    );
    err.summary = ringkas || "Permintaan gagal. Coba lagi sebentar lagi.";
    if (
      hasil.details &&
      typeof hasil.details === "object" &&
      !Array.isArray(hasil.details)
    ) {
      err.details = hasil.details;
    }
    throw err;
  }
  return hasil;
}
