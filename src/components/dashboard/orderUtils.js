import {
  getStatusPesananConfig,
  STATUS_PESANAN_ORDER,
} from "@/components/shared/StatusBadge";

// Target sentuh minimal 44px + outline fokus WCAG 2.2 AA (selaras dengan productUtils & categoryUtils)
export const CONTROL =
  "min-h-11 min-w-11 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export const LIMIT_PESANAN = 10;
export const DEFAULT_SORT_PESANAN = "terbaru";
export const MAX_CARI_PESANAN = 100;
export const MAX_KURIR = 50;
export const MAX_RESI = 100;

const MAX_PAGE = 100000;
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const HARI_MS = 24 * 60 * 60 * 1000;

export const OPSI_STATUS_PESANAN = STATUS_PESANAN_ORDER.map((value) => ({
  value,
  label: getStatusPesananConfig(value).label,
}));

export const OPSI_PERIODE_PESANAN = [
  { value: "", label: "Semua Waktu" },
  { value: "hari_ini", label: "Hari Ini" },
  { value: "7_hari", label: "7 Hari Terakhir" },
  { value: "30_hari", label: "30 Hari Terakhir" },
];

export const OPSI_URUTKAN_PESANAN = [
  {
    value: "terbaru",
    label: "Terbaru",
    desc: "Pesanan yang paling baru masuk tampil lebih dulu",
  },
  {
    value: "terlama",
    label: "Terlama",
    desc: "Dahulukan pesanan yang paling awal masuk",
  },
  {
    value: "total_desc",
    label: "Total Tertinggi",
    desc: "Urutkan dari nilai pembayaran terbesar",
  },
  {
    value: "total_asc",
    label: "Total Terendah",
    desc: "Urutkan dari nilai pembayaran terkecil",
  },
];

export const FILTER_PESANAN_KOSONG = {
  status: "",
  periode: "",
};

export const DAFTAR_KURIR_POPULER = [
  "JNE",
  "J&T Express",
  "SiCepat",
  "AnterAja",
  "Pos Indonesia",
  "Ninja Xpress",
  "ID Express",
  "Shopee Express",
];

const STATUS_VALID = new Set(STATUS_PESANAN_ORDER);
const PERIODE_VALID = new Set(["hari_ini", "7_hari", "30_hari"]);
const SORT_VALID = new Set(OPSI_URUTKAN_PESANAN.map((item) => item.value));

// id dipakai sebagai tie-breaker agar baris tidak bergeser antarhalaman
const ORDER_BY_PESANAN = {
  terbaru: [{ createdAt: "desc" }, { id: "asc" }],
  terlama: [{ createdAt: "asc" }, { id: "asc" }],
  total_desc: [{ totalBayar: "desc" }, { createdAt: "desc" }, { id: "asc" }],
  total_asc: [{ totalBayar: "asc" }, { createdAt: "desc" }, { id: "asc" }],
};

const LABEL_METODE_BAYAR = {
  bank_transfer: "Transfer Bank",
  echannel: "Mandiri Bill",
  permata: "Permata VA",
  bca_va: "BCA VA",
  bni_va: "BNI VA",
  bri_va: "BRI VA",
  qris: "QRIS",
  gopay: "GoPay",
  shopeepay: "ShopeePay",
  dana: "DANA",
  ovo: "OVO",
  cstore: "Minimarket",
  credit_card: "Kartu Kredit",
};

function ambilStringParam(value) {
  if (Array.isArray(value)) return typeof value[0] === "string" ? value[0] : "";
  return typeof value === "string" ? value : "";
}

function rapikanSpasi(text) {
  return String(text ?? "")
    .trim()
    .replace(/\s+/g, " ");
}

export function ambilBatasTanggalPeriode(periode, sekarang = new Date()) {
  if (!PERIODE_VALID.has(periode)) return null;

  const wibSekarang = new Date(sekarang.getTime() + WIB_OFFSET_MS);
  const awalHariIniMs =
    Date.UTC(
      wibSekarang.getUTCFullYear(),
      wibSekarang.getUTCMonth(),
      wibSekarang.getUTCDate(),
    ) - WIB_OFFSET_MS;

  if (periode === "hari_ini") return new Date(awalHariIniMs);
  if (periode === "7_hari") return new Date(awalHariIniMs - 6 * HARI_MS);
  if (periode === "30_hari") return new Date(awalHariIniMs - 29 * HARI_MS);
  return null;
}

export function labelUrutanPesanan(sort = DEFAULT_SORT_PESANAN) {
  return (
    OPSI_URUTKAN_PESANAN.find((item) => item.value === sort)?.label ?? "Terbaru"
  );
}

export function labelPeriodePesanan(periode = "") {
  return (
    OPSI_PERIODE_PESANAN.find((item) => item.value === periode)?.label ??
    "Semua Waktu"
  );
}

export function orderByPesanan(sort = DEFAULT_SORT_PESANAN) {
  return Object.hasOwn(ORDER_BY_PESANAN, sort)
    ? ORDER_BY_PESANAN[sort]
    : ORDER_BY_PESANAN[DEFAULT_SORT_PESANAN];
}

export function ambilFilterPesanan(searchParams = {}) {
  const cari = rapikanSpasi(ambilStringParam(searchParams?.cari)).slice(
    0,
    MAX_CARI_PESANAN,
  );

  const statusMentah = ambilStringParam(searchParams?.status)
    .trim()
    .toUpperCase();
  const status = STATUS_VALID.has(statusMentah) ? statusMentah : "";

  const periodeMentah = ambilStringParam(searchParams?.periode).trim();
  const periode = PERIODE_VALID.has(periodeMentah) ? periodeMentah : "";

  const sortMentah = ambilStringParam(searchParams?.sort).trim();
  const sort = SORT_VALID.has(sortMentah) ? sortMentah : DEFAULT_SORT_PESANAN;

  const pageMentah = ambilStringParam(searchParams?.page).trim();
  const angkaPage = /^\d+$/.test(pageMentah) ? Number(pageMentah) : 1;
  const page = angkaPage >= 1 ? Math.min(angkaPage, MAX_PAGE) : 1;

  return { cari, status, periode, sort, page };
}

export function wherePesanan({ cari = "", status = "", periode = "" } = {}) {
  const where = {};

  if (STATUS_VALID.has(status)) {
    where.status = status;
  }

  const batasTanggal = ambilBatasTanggalPeriode(periode);
  if (batasTanggal) {
    where.createdAt = { gte: batasTanggal };
  }

  const keyword = rapikanSpasi(cari).slice(0, MAX_CARI_PESANAN);
  if (keyword) {
    where.OR = [
      { kodePesanan: { contains: keyword, mode: "insensitive" } },
      { namaPenerima: { contains: keyword, mode: "insensitive" } },
      { noHpPenerima: { contains: keyword, mode: "insensitive" } },
      { nomorResi: { contains: keyword, mode: "insensitive" } },
      { kurir: { contains: keyword, mode: "insensitive" } },
      { user: { name: { contains: keyword, mode: "insensitive" } } },
      { user: { email: { contains: keyword, mode: "insensitive" } } },
    ];
  }

  return where;
}

export function hrefPesanan({
  cari = "",
  status = "",
  periode = "",
  sort = DEFAULT_SORT_PESANAN,
  page = 1,
} = {}) {
  const params = new URLSearchParams();
  const keyword = rapikanSpasi(cari).slice(0, MAX_CARI_PESANAN);

  if (keyword) params.set("cari", keyword);
  if (STATUS_VALID.has(status)) params.set("status", status);
  if (PERIODE_VALID.has(periode)) params.set("periode", periode);
  if (SORT_VALID.has(sort) && sort !== DEFAULT_SORT_PESANAN) {
    params.set("sort", sort);
  }
  if (page > 1) params.set("page", String(page));

  const query = params.toString();
  return query ? `/dashboard/pesanan?${query}` : "/dashboard/pesanan";
}

export function hitungFilterPesananAktif(filter = {}) {
  let count = 0;
  if (STATUS_VALID.has(filter.status)) count += 1;
  if (PERIODE_VALID.has(filter.periode)) count += 1;
  return count;
}

export function adaFilterPesanan(filter = {}) {
  return Boolean(filter?.cari || hitungFilterPesananAktif(filter) > 0);
}

// Menghitung "Tampilkan X pesanan" secara instan di Filter Sheet (mirroring wherePesanan)
export function hitungPesananCocok(indexPesanan, filter = {}) {
  if (!Array.isArray(indexPesanan)) return null;

  const batasTanggal = ambilBatasTanggalPeriode(filter.periode);
  const batasMs = batasTanggal ? batasTanggal.getTime() : null;

  let total = 0;
  for (const item of indexPesanan) {
    if (STATUS_VALID.has(filter.status) && item.status !== filter.status) {
      continue;
    }
    if (batasMs !== null) {
      const waktuMs = new Date(item.createdAt).getTime();
      if (!Number.isFinite(waktuMs) || waktuMs < batasMs) continue;
    }
    total += 1;
  }

  return total;
}

export function hitungTotalItemPesanan(detailPesanan) {
  if (!Array.isArray(detailPesanan)) return 0;
  return detailPesanan.reduce(
    (acc, item) => acc + (Number(item?.jumlah) || 0),
    0,
  );
}

export function formatMetodePembayaran(metode) {
  if (!metode || typeof metode !== "string") return "—";
  const kunci = metode.trim().toLowerCase();
  if (Object.hasOwn(LABEL_METODE_BAYAR, kunci)) {
    return LABEL_METODE_BAYAR[kunci];
  }
  return kunci
    .replaceAll("_", " ")
    .replace(/\b\w/g, (huruf) => huruf.toUpperCase());
}

export function validasiKirimPesanan({ kurir = "", nomorResi = "" } = {}) {
  const errors = {};
  const cleanKurir = String(kurir).trim();
  const cleanResi = String(nomorResi).trim();

  if (!cleanKurir) {
    errors.kurir = "Nama kurir wajib diisi.";
  } else if (cleanKurir.length > MAX_KURIR) {
    errors.kurir = `Nama kurir maksimal ${MAX_KURIR} karakter.`;
  }

  if (!cleanResi) {
    errors.nomorResi = "Nomor resi wajib diisi.";
  } else if (cleanResi.length > MAX_RESI) {
    errors.nomorResi = `Nomor resi maksimal ${MAX_RESI} karakter.`;
  }

  return { errors, cleanKurir, cleanResi };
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

export async function kirimPesanan(url, method, body) {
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
