// Konstanta & helper bersama untuk halaman dan API Kategori

// Target sentuh minimal 44px + outline fokus yang jelas (menimpa outline-none bawaan Button)
export const CONTROL =
  "min-h-11 min-w-11 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// Slug ini menentukan aturan Alat & Bahan (isHandmade & bisaCustom = false)
export const SLUG_TERKUNCI = "alat-dan-bahan";

export const DEFAULT_STATUS_FILTER = "semua";
export const DEFAULT_SORT = "urutan_asc";

export const STATUS_FILTER_OPTIONS = [
  { value: "semua", label: "Semua" },
  { value: "terisi", label: "Terisi Produk" },
  { value: "kosong", label: "Kosong" },
];

export const SORT_OPTIONS = [
  { value: "urutan_asc", label: "Urutan Tampil (1–9)" },
  { value: "urutan_desc", label: "Urutan Terbalik (9–1)" },
  { value: "produk_desc", label: "Produk Terbanyak" },
  { value: "nama_asc", label: "Nama (A–Z)" },
  { value: "terbaru", label: "Terbaru Ditambahkan" },
];

const VALID_STATUS = new Set(STATUS_FILTER_OPTIONS.map((item) => item.value));
const VALID_SORT = new Set(SORT_OPTIONS.map((item) => item.value));

export function parseStatusFilter(value) {
  return VALID_STATUS.has(value) ? value : DEFAULT_STATUS_FILTER;
}

export function parseSortKategori(value) {
  return VALID_SORT.has(value) ? value : DEFAULT_SORT;
}

export function buildKategoriWhere({ cari = "", status = DEFAULT_STATUS_FILTER } = {}) {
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
      return [{ produk: { _count: "desc" } }, { urutan: "asc" }, { nama: "asc" }];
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
  const daftar = typeof details === "string" ? [details] : Object.values(details);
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
    const pesan = [hasil.error, teksDetail(hasil.details)].filter(Boolean).join(" ");
    throw new Error(pesan || "Permintaan gagal. Coba lagi sebentar lagi.");
  }
  return hasil;
}