// Konstanta & helper bersama untuk halaman dan komponen Dashboard Produk

// Target sentuh minimal 44px + outline fokus yang jelas (selaras dengan categoryUtils.js)
export const CONTROL =
  "min-h-11 min-w-11 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export const LIMIT_PRODUK = 10;
export const MAX_GALERI = 10;
export const TIPE_FOTO = ["image/jpeg", "image/png", "image/webp"];

const SLUG_ALAT_BAHAN = "alat-dan-bahan";
const MAX_UKURAN_FOTO = 2 * 1024 * 1024; // 2 MB
const MAX_PAGE = 100000;
const MAX_INT = 2147483647;
const MAX_CARI = 100;
const MAX_NAMA = 150;
const MAX_DESKRIPSI = 5000;
const MAX_SPESIFIKASI = 100;
const MAX_PERAWATAN = 1000;
const MAX_WARNA = 20;
const MAX_NAMA_WARNA = 50;
const MAX_NAMA_WARNA_AI = 40;
const MAX_HARI_PO = 365;

const REMOTE_HOSTS_BEBAS = new Set([
  "placehold.co",
  "lh3.googleusercontent.com",
]);

function ambilStringParam(value) {
  if (Array.isArray(value)) return typeof value[0] === "string" ? value[0] : "";
  return typeof value === "string" ? value : "";
}

function rapikanSpasi(text) {
  return text.trim().replace(/\s+/g, " ");
}

function slugify(text) {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " dan ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parsePilihanWarna(teks) {
  if (typeof teks !== "string") return [];
  const daftar = teks
    .split(",")
    .map((item) => rapikanSpasi(item))
    .filter(Boolean);
  return [...new Set(daftar)];
}

function samaArray(a, b) {
  return a.length === b.length && a.every((item, i) => item === b[i]);
}

export function isAlatBahan(kategori) {
  return kategori?.slug === SLUG_ALAT_BAHAN;
}

export function ambilFilter(searchParams = {}) {
  const cari = rapikanSpasi(ambilStringParam(searchParams?.cari)).slice(
    0,
    MAX_CARI,
  );
  const kategori = ambilStringParam(searchParams?.kategori).trim();
  const statusMentah = ambilStringParam(searchParams?.status).trim();
  const status =
    statusMentah === "aktif" || statusMentah === "nonaktif" ? statusMentah : "";

  const pageMentah = ambilStringParam(searchParams?.page).trim();
  const angkaPage = /^\d+$/.test(pageMentah) ? Number(pageMentah) : 1;
  const page = angkaPage >= 1 ? Math.min(angkaPage, MAX_PAGE) : 1;

  return { cari, kategori, status, page };
}

export function whereProduk({ cari = "", kategori = "", status = "" } = {}) {
  const where = {};

  if (status === "aktif") where.isAktif = true;
  if (status === "nonaktif") where.isAktif = false;

  const keyword = typeof cari === "string" ? rapikanSpasi(cari) : "";
  if (keyword) {
    where.OR = [
      { nama: { contains: keyword, mode: "insensitive" } },
      { deskripsi: { contains: keyword, mode: "insensitive" } },
    ];
  }

  const slug = typeof kategori === "string" ? kategori.trim() : "";
  if (slug) where.kategori = { slug };

  return where;
}

export function hrefProduk({
  cari = "",
  kategori = "",
  status = "",
  page = 1,
} = {}) {
  const params = new URLSearchParams();
  const keyword = typeof cari === "string" ? rapikanSpasi(cari) : "";
  const slug = typeof kategori === "string" ? kategori.trim() : "";

  if (keyword) params.set("cari", keyword);
  if (slug) params.set("kategori", slug);
  if (status === "aktif" || status === "nonaktif") params.set("status", status);
  if (page > 1) params.set("page", String(page));

  const query = params.toString();
  return query ? `/dashboard/produk?${query}` : "/dashboard/produk";
}

export function bisaNextImage(url) {
  if (typeof url !== "string" || !url) return false;
  if (url.startsWith("/")) return !url.startsWith("//");

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    if (REMOTE_HOSTS_BEBAS.has(parsed.hostname)) return true;

    const bagian = parsed.hostname.split(".");
    const isSupabaseHost =
      bagian.length === 3 &&
      bagian[0].length > 0 &&
      bagian[1] === "supabase" &&
      bagian[2] === "co";

    return (
      isSupabaseHost && parsed.pathname.startsWith("/storage/v1/object/public/")
    );
  } catch {
    return false;
  }
}

export function infoStok(stok) {
  const jumlah = Number.isFinite(stok) ? stok : 0;
  if (jumlah <= 0) {
    return {
      label: "Habis",
      className: "bg-danger-tint font-medium text-danger",
    };
  }
  if (jumlah <= 3) {
    return {
      label: `Sisa ${jumlah}`,
      className: "bg-warning-bg font-medium text-warning-text",
    };
  }
  return { label: String(jumlah), className: "" };
}

export function cekFileFoto(file) {
  if (!file || file.size <= 0) {
    return "File foto tidak boleh kosong.";
  }
  if (!TIPE_FOTO.includes(file.type) || file.size > MAX_UKURAN_FOTO) {
    return "Ukuran foto maksimal 2 MB dengan format JPG, PNG, atau WebP.";
  }
  return "";
}

export function nilaiAwal(produk) {
  const galeriUrl = Array.isArray(produk?.galeriUrl) ? produk.galeriUrl : [];
  const galeriPath = Array.isArray(produk?.galeriPath) ? produk.galeriPath : [];

  return {
    foto: produk?.gambarUrl
      ? { url: produk.gambarUrl, path: produk.gambarPath || null, file: null }
      : null,
    galeri: galeriUrl.map((url, i) => ({
      url,
      path: galeriPath[i] || null,
      file: null,
    })),
    nama: produk?.nama ?? "",
    kategoriId: produk?.kategoriId ?? "",
    harga: produk?.harga != null ? String(produk.harga) : "",
    stok: produk?.stok != null ? String(produk.stok) : "0",
    isHandmade: produk ? Boolean(produk.isHandmade) : true,
    bisaCustom: produk ? Boolean(produk.bisaCustom) : false,
    isAktif: produk ? Boolean(produk.isAktif) : true,
    pilihanWarna: Array.isArray(produk?.pilihanWarna)
      ? produk.pilihanWarna.join(", ")
      : "",
    bahanBenang: produk?.bahanBenang ?? "",
    ukuran: produk?.ukuran ?? "",
    estimasiHariPo:
      produk?.estimasiHariPo != null ? String(produk.estimasiHariPo) : "",
    deskripsi: produk?.deskripsi ?? "",
    caraPerawatan: produk?.caraPerawatan ?? "",
  };
}

export function validasiProduk(nilai) {
  const error = {};

  if (!nilai.foto?.url) {
    error.foto = "Foto utama wajib diisi.";
  }
  if (Array.isArray(nilai.galeri) && nilai.galeri.length > MAX_GALERI) {
    error.galeri = `Foto galeri maksimal ${MAX_GALERI}.`;
  }

  const nama = rapikanSpasi(nilai.nama || "");
  if (!nama) {
    error.nama = "Nama produk wajib diisi.";
  } else if (nama.length > MAX_NAMA) {
    error.nama = `Nama produk maksimal ${MAX_NAMA} karakter.`;
  } else if (!slugify(nama)) {
    error.nama = "Nama produk harus mengandung huruf atau angka.";
  }

  if (!(nilai.kategoriId || "").trim()) {
    error.kategoriId = "Kategori wajib dipilih.";
  }

  const hargaTeks = (nilai.harga || "").trim();
  const harga = /^\d+$/.test(hargaTeks) ? Number(hargaTeks) : NaN;
  if (!Number.isInteger(harga) || harga <= 0 || harga > MAX_INT) {
    error.harga = "Harga harus berupa angka bulat lebih dari 0.";
  }

  const stokTeks = (nilai.stok || "").trim();
  const stok = /^\d+$/.test(stokTeks) ? Number(stokTeks) : NaN;
  if (!Number.isInteger(stok) || stok < 0 || stok > MAX_INT) {
    error.stok = "Stok harus berupa angka bulat 0 atau lebih.";
  }

  const warna = parsePilihanWarna(nilai.pilihanWarna);
  if (warna.length > MAX_WARNA) {
    error.pilihanWarna = `Pilihan warna atau varian maksimal ${MAX_WARNA} item.`;
  } else if (warna.some((item) => item.length > MAX_NAMA_WARNA)) {
    error.pilihanWarna = `Setiap pilihan warna atau varian maksimal ${MAX_NAMA_WARNA} karakter.`;
  }

  if ((nilai.bahanBenang || "").trim().length > MAX_SPESIFIKASI) {
    error.bahanBenang = `Bahan benang maksimal ${MAX_SPESIFIKASI} karakter.`;
  }
  if ((nilai.ukuran || "").trim().length > MAX_SPESIFIKASI) {
    error.ukuran = `Ukuran maksimal ${MAX_SPESIFIKASI} karakter.`;
  }

  const poTeks = (nilai.estimasiHariPo || "").trim();
  if (poTeks) {
    const hariPo = /^\d+$/.test(poTeks) ? Number(poTeks) : NaN;
    if (!Number.isInteger(hariPo) || hariPo < 1 || hariPo > MAX_HARI_PO) {
      error.estimasiHariPo = `Estimasi PO harus 1 sampai ${MAX_HARI_PO} hari, atau dikosongkan.`;
    }
  }

  const deskripsi = (nilai.deskripsi || "").trim();
  if (!deskripsi) {
    error.deskripsi = "Deskripsi wajib diisi.";
  } else if (deskripsi.length > MAX_DESKRIPSI) {
    error.deskripsi = `Deskripsi maksimal ${MAX_DESKRIPSI} karakter.`;
  }

  if ((nilai.caraPerawatan || "").trim().length > MAX_PERAWATAN) {
    error.caraPerawatan = `Cara perawatan maksimal ${MAX_PERAWATAN} karakter.`;
  }

  return error;
}

export function buatPayload(nilai, kategori, produk) {
  const terkunci = isAlatBahan(kategori);
  const poTeks = (nilai.estimasiHariPo || "").trim();

  const baru = {
    kategoriId: (nilai.kategoriId || "").trim(),
    nama: rapikanSpasi(nilai.nama || ""),
    deskripsi: (nilai.deskripsi || "").trim(),
    harga: Number((nilai.harga || "").trim()),
    stok:
      (nilai.stok || "").trim() === "" ? 0 : Number((nilai.stok || "").trim()),
    gambarUrl: nilai.foto?.url || "",
    gambarPath: nilai.foto?.path || null,
    galeriUrl: (nilai.galeri || []).map((item) => item.url),
    galeriPath: (nilai.galeri || []).map((item) => item.path || ""),
    isHandmade: terkunci ? false : Boolean(nilai.isHandmade),
    bisaCustom: terkunci ? false : Boolean(nilai.bisaCustom),
    pilihanWarna: parsePilihanWarna(nilai.pilihanWarna),
    estimasiHariPo: poTeks ? Number(poTeks) : null,
    bahanBenang: (nilai.bahanBenang || "").trim() || null,
    ukuran: (nilai.ukuran || "").trim() || null,
    caraPerawatan: (nilai.caraPerawatan || "").trim() || null,
    isAktif: Boolean(nilai.isAktif),
  };

  if (!produk) return baru;

  const lama = {
    kategoriId: produk.kategoriId ?? "",
    nama: produk.nama ?? "",
    deskripsi: produk.deskripsi ?? "",
    harga: produk.harga,
    stok: produk.stok ?? 0,
    gambarUrl: produk.gambarUrl ?? "",
    gambarPath: produk.gambarPath || null,
    galeriUrl: Array.isArray(produk.galeriUrl) ? produk.galeriUrl : [],
    galeriPath: Array.isArray(produk.galeriPath)
      ? produk.galeriPath.map((path) => path || "")
      : [],
    isHandmade: Boolean(produk.isHandmade),
    bisaCustom: Boolean(produk.bisaCustom),
    pilihanWarna: Array.isArray(produk.pilihanWarna) ? produk.pilihanWarna : [],
    estimasiHariPo: produk.estimasiHariPo ?? null,
    bahanBenang: produk.bahanBenang || null,
    ukuran: produk.ukuran || null,
    caraPerawatan: produk.caraPerawatan || null,
    isAktif: Boolean(produk.isAktif),
  };

  const diff = {};

  // Pasangan URL & path foto utama selalu dikirim bersamaan agar validasi & auto-delete aman
  if (
    baru.gambarUrl !== lama.gambarUrl ||
    baru.gambarPath !== lama.gambarPath
  ) {
    diff.gambarUrl = baru.gambarUrl;
    diff.gambarPath = baru.gambarPath;
  }

  // Pasangan URL & path galeri selalu dikirim bersamaan dengan panjang array sejajar
  if (
    !samaArray(baru.galeriUrl, lama.galeriUrl) ||
    !samaArray(baru.galeriPath, lama.galeriPath)
  ) {
    diff.galeriUrl = baru.galeriUrl;
    diff.galeriPath = baru.galeriPath;
  }

  if (!samaArray(baru.pilihanWarna, lama.pilihanWarna)) {
    diff.pilihanWarna = baru.pilihanWarna;
  }

  const fieldSkalar = [
    "kategoriId",
    "nama",
    "deskripsi",
    "harga",
    "stok",
    "isHandmade",
    "bisaCustom",
    "estimasiHariPo",
    "bahanBenang",
    "ukuran",
    "caraPerawatan",
    "isAktif",
  ];

  for (const field of fieldSkalar) {
    if (baru[field] !== lama[field]) {
      diff[field] = baru[field];
    }
  }

  return diff;
}

export function buatPayloadAI(nilai, kategori) {
  const terkunci = isAlatBahan(kategori);
  const warnaUnik = [];
  const sudahAda = new Set();

  for (const item of parsePilihanWarna(nilai.pilihanWarna)) {
    const dipotong = item.slice(0, MAX_NAMA_WARNA_AI).trim();
    const kunci = dipotong.toLowerCase();
    if (!dipotong || sudahAda.has(kunci)) continue;
    sudahAda.add(kunci);
    warnaUnik.push(dipotong);
    if (warnaUnik.length >= MAX_WARNA) break;
  }

  const payload = {
    nama: rapikanSpasi(nilai.nama || "").slice(0, MAX_NAMA),
    kategori: rapikanSpasi(kategori?.nama || kategori?.slug || "").slice(
      0,
      100,
    ),
    isHandmade: terkunci ? false : Boolean(nilai.isHandmade),
    bisaCustom: terkunci ? false : Boolean(nilai.bisaCustom),
    pilihanWarna: warnaUnik,
  };

  const bahanBenang = rapikanSpasi(nilai.bahanBenang || "").slice(
    0,
    MAX_SPESIFIKASI,
  );
  if (bahanBenang) payload.bahanBenang = bahanBenang;

  const ukuran = rapikanSpasi(nilai.ukuran || "").slice(0, MAX_SPESIFIKASI);
  if (ukuran) payload.ukuran = ukuran;

  return payload;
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

export async function kirimJson(url, method, body) {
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
    const pesan = [hasil.error, teksDetail(hasil.details)]
      .filter(Boolean)
      .join(" ");
    throw new Error(pesan || "Permintaan gagal. Coba lagi sebentar lagi.");
  }
  return hasil;
}

export async function unggahFoto(file) {
  const formData = new FormData();
  formData.append("file", file);

  let response;
  try {
    response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
  } catch {
    throw new Error("Koneksi terputus saat mengunggah foto. Coba lagi.");
  }

  const hasil = await response.json().catch(() => ({}));
  if (!response.ok || !hasil?.data?.gambarUrl) {
    const pesan = [hasil.error, teksDetail(hasil.details)]
      .filter(Boolean)
      .join(" ");
    throw new Error(pesan || "Foto belum berhasil diunggah. Coba lagi.");
  }

  return {
    url: hasil.data.gambarUrl,
    path: hasil.data.gambarPath ?? null,
    file: null,
  };
}
