import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession, isAdmin, requireAdmin } from "@/lib/session";
import { extractSupabaseObjectPath } from "@/lib/supabase-storage";

const BUCKET = "produk";
const SLUG_ALAT_BAHAN = "alat-dan-bahan";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 100;
const MAX_PAGE = 100000; // mencegah nilai skip di luar batas database
const MAX_INT = 2147483647; // batas tipe Int di PostgreSQL

const MAX_CARI = 100;
const MAX_NAMA = 150;
const MAX_DESKRIPSI = 5000;
const MAX_SPESIFIKASI = 100; // bahanBenang & ukuran
const MAX_PERAWATAN = 1000;
const MAX_GALERI = 10;
const MAX_WARNA = 20;
const MAX_NAMA_WARNA = 50;
const MAX_HARI_PO = 365;
const MAX_PERCOBAAN_SLUG = 3;

const PRODUK_INCLUDE = {
  kategori: { select: { id: true, nama: true, slug: true } },
};

// id dipakai sebagai pembeda terakhir agar produk tidak dobel antarhalaman
const ORDER_BY = {
  terbaru: [{ createdAt: "desc" }, { id: "asc" }],
  harga_asc: [{ harga: "asc" }, { createdAt: "desc" }, { id: "asc" }],
  harga_desc: [{ harga: "desc" }, { createdAt: "desc" }, { id: "asc" }],
};

function errorResponse(error, status, details) {
  return NextResponse.json(
    details ? { error, details } : { error },
    { status },
  );
}

function parseQueryInt(value) {
  if (!value || !/^\d+$/.test(value)) return null;
  const number = Number(value);
  return number <= MAX_INT ? number : null;
}

function parseQueryBoolean(value) {
  if (value === "true") return true;
  if (value === "false") return false;
  return null;
}

// "Tas Selempang Rajut" -> "tas-selempang-rajut"
function slugify(text) {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " dan ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Menerima URL http(s) atau path lokal seperti "/images/produk/tas.webp"
function isImageUrl(value) {
  if (typeof value !== "string" || !value) return false;
  if (value.startsWith("/")) return !value.startsWith("//");
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

// Path yang diisi harus menunjuk ke file yang sama dengan URL-nya
function isPathSesuaiUrl(path, url) {
  return extractSupabaseObjectPath(url, BUCKET) === path;
}

function parseTeksOpsional(body, field, label, max, details) {
  const raw = body[field] ?? "";
  if (typeof raw !== "string") {
    details[field] = `${label} harus berupa teks.`;
    return null;
  }
  const value = raw.trim();
  if (value.length > max) {
    details[field] = `${label} maksimal ${max} karakter.`;
  }
  return value || null;
}

function parseBoolean(body, field, fallback, details) {
  const value = body[field] ?? fallback;
  if (typeof value !== "boolean") {
    details[field] = `${field} harus bernilai true atau false.`;
  }
  return value;
}

function parseFoto(body, details) {
  const gambarUrl =
    typeof body.gambarUrl === "string" ? body.gambarUrl.trim() : "";
  if (!gambarUrl) {
    details.gambarUrl = "Foto utama wajib diisi.";
  } else if (!isImageUrl(gambarUrl)) {
    details.gambarUrl = "URL foto utama tidak valid.";
  }

  const gambarPath = body.gambarPath || null;
  if (gambarPath !== null && !isPathSesuaiUrl(gambarPath, gambarUrl)) {
    details.gambarPath = "Path foto utama tidak sesuai dengan URL-nya.";
  }

  const galeriUrl = body.galeriUrl ?? [];
  const galeriPath = body.galeriPath ?? [];
  if (!Array.isArray(galeriUrl) || !galeriUrl.every(isImageUrl)) {
    details.galeriUrl = "Galeri harus berupa daftar URL foto yang valid.";
  } else if (galeriUrl.length > MAX_GALERI) {
    details.galeriUrl = `Foto galeri maksimal ${MAX_GALERI}.`;
  } else if (
    !Array.isArray(galeriPath) ||
    galeriPath.length !== galeriUrl.length
  ) {
    details.galeriPath = "Jumlah galeriPath harus sama dengan galeriUrl.";
  } else if (
    // String kosong diizinkan untuk foto dari luar Supabase
    !galeriPath.every(
      (path, i) => path === "" || isPathSesuaiUrl(path, galeriUrl[i]),
    )
  ) {
    details.galeriPath = "Path foto galeri tidak sesuai dengan URL-nya.";
  }

  return { gambarUrl, gambarPath, galeriUrl, galeriPath };
}

function parsePilihanWarna(body, details) {
  const raw = body.pilihanWarna ?? [];
  const valid =
    Array.isArray(raw) &&
    raw.length <= MAX_WARNA &&
    raw.every(
      (warna) =>
        typeof warna === "string" &&
        warna.trim() &&
        warna.trim().length <= MAX_NAMA_WARNA,
    );

  if (!valid) {
    details.pilihanWarna = `Pilihan warna berupa daftar teks, maksimal ${MAX_WARNA} item.`;
    return [];
  }
  return [...new Set(raw.map((warna) => warna.trim()))];
}

// Hanya field di bawah ini yang disimpan (anti-overposting)
function validateProduk(body) {
  const details = {};

  const kategoriId =
    typeof body.kategoriId === "string" ? body.kategoriId.trim() : "";
  if (!kategoriId) details.kategoriId = "Kategori wajib dipilih.";

  const nama =
    typeof body.nama === "string" ? body.nama.trim().replace(/\s+/g, " ") : "";
  if (!nama) {
    details.nama = "Nama produk wajib diisi.";
  } else if (nama.length > MAX_NAMA) {
    details.nama = `Nama produk maksimal ${MAX_NAMA} karakter.`;
  } else if (!slugify(nama)) {
    details.nama = "Nama produk harus mengandung huruf atau angka.";
  }

  const deskripsi =
    typeof body.deskripsi === "string" ? body.deskripsi.trim() : "";
  if (!deskripsi) {
    details.deskripsi = "Deskripsi wajib diisi.";
  } else if (deskripsi.length > MAX_DESKRIPSI) {
    details.deskripsi = `Deskripsi maksimal ${MAX_DESKRIPSI} karakter.`;
  }

  const { harga } = body;
  if (!Number.isInteger(harga) || harga <= 0 || harga > MAX_INT) {
    details.harga = "Harga harus berupa angka bulat lebih dari 0.";
  }

  const stok = body.stok ?? 0;
  if (!Number.isInteger(stok) || stok < 0 || stok > MAX_INT) {
    details.stok = "Stok harus berupa angka bulat 0 atau lebih.";
  }

  const estimasiHariPo = body.estimasiHariPo ?? null;
  if (
    estimasiHariPo !== null &&
    (!Number.isInteger(estimasiHariPo) ||
      estimasiHariPo < 1 ||
      estimasiHariPo > MAX_HARI_PO)
  ) {
    details.estimasiHariPo = `Estimasi PO harus 1 sampai ${MAX_HARI_PO} hari, atau dikosongkan.`;
  }

  const data = {
    kategoriId,
    nama,
    deskripsi,
    harga,
    stok,
    ...parseFoto(body, details),
    isHandmade: parseBoolean(body, "isHandmade", true, details),
    bisaCustom: parseBoolean(body, "bisaCustom", false, details),
    pilihanWarna: parsePilihanWarna(body, details),
    estimasiHariPo,
    bahanBenang: parseTeksOpsional(
      body,
      "bahanBenang",
      "Bahan benang",
      MAX_SPESIFIKASI,
      details,
    ),
    ukuran: parseTeksOpsional(
      body,
      "ukuran",
      "Ukuran",
      MAX_SPESIFIKASI,
      details,
    ),
    caraPerawatan: parseTeksOpsional(
      body,
      "caraPerawatan",
      "Cara perawatan",
      MAX_PERAWATAN,
      details,
    ),
    isAktif: parseBoolean(body, "isAktif", true, details),
  };

  return { data, details };
}

// Menambahkan akhiran -2, -3, dst. jika slug sudah dipakai
async function buatSlugUnik(nama) {
  const base = slugify(nama).slice(0, MAX_NAMA).replace(/-+$/, "");
  const existing = await prisma.produk.findMany({
    where: { slug: { startsWith: base } },
    select: { slug: true },
  });
  const terpakai = new Set(existing.map((produk) => produk.slug));

  let slug = base;
  for (let i = 2; terpakai.has(slug); i += 1) {
    slug = `${base}-${i}`;
  }
  return slug;
}

export async function GET(request) {
  try {
    const { searchParams } = request.nextUrl;

    const cari = searchParams.get("cari")?.trim().replace(/\s+/g, " ") ?? "";
    if (cari.length > MAX_CARI) {
      return errorResponse("Parameter pencarian tidak valid.", 400, {
        cari: `Kata kunci pencarian maksimal ${MAX_CARI} karakter.`,
      });
    }

    const page = Math.min(
      parseQueryInt(searchParams.get("page")) || DEFAULT_PAGE,
      MAX_PAGE,
    );
    const limit = Math.min(
      parseQueryInt(searchParams.get("limit")) || DEFAULT_LIMIT,
      MAX_LIMIT,
    );

    // ?semua=true diabaikan untuk pengunjung dan role USER
    let tampilkanSemua = false;
    if (searchParams.get("semua") === "true") {
      const session = await getServerSession(request.headers);
      tampilkanSemua = isAdmin(session?.user);
    }

    const where = tampilkanSemua ? {} : { isAktif: true };

    // ?status= hanya untuk ADMIN dengan ?semua=true; nilai lain diabaikan
    if (tampilkanSemua) {
      const status = searchParams.get("status");
      if (status === "aktif") where.isAktif = true;
      if (status === "nonaktif") where.isAktif = false;
    }

    if (cari) {
      where.OR = [
        { nama: { contains: cari, mode: "insensitive" } },
        { deskripsi: { contains: cari, mode: "insensitive" } },
      ];
    }

    const kategori = searchParams.get("kategori")?.trim();
    if (kategori) where.kategori = { slug: kategori };

    const handmade = parseQueryBoolean(searchParams.get("handmade"));
    if (handmade !== null) where.isHandmade = handmade;

    if (searchParams.get("bisaCustom") === "true") where.bisaCustom = true;
    if (searchParams.get("readyStock") === "true") where.stok = { gt: 0 };

    const minHarga = parseQueryInt(searchParams.get("minHarga"));
    const maxHarga = parseQueryInt(searchParams.get("maxHarga"));
    if (minHarga !== null || maxHarga !== null) {
      where.harga = {
        ...(minHarga !== null && { gte: minHarga }),
        ...(maxHarga !== null && { lte: maxHarga }),
      };
    }

    const sort = searchParams.get("sort");
    const orderBy = Object.hasOwn(ORDER_BY, sort)
      ? ORDER_BY[sort]
      : ORDER_BY.terbaru;

    const [data, total] = await prisma.$transaction([
      prisma.produk.findMany({
        where,
        include: PRODUK_INCLUDE,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.produk.count({ where }),
    ]);

    return NextResponse.json({
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("GET /api/produk:", error);
    return errorResponse("Daftar produk gagal dimuat. Silakan coba lagi.", 500);
  }
}

export async function POST(request) {
  try {
    const { error: authError } = await requireAdmin(request);
    if (authError) return authError;

    let body;
    try {
      body = await request.json();
    } catch {
      return errorResponse("Data yang dikirim tidak valid.", 400);
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return errorResponse("Data yang dikirim tidak valid.", 400);
    }

    const { data, details } = validateProduk(body);

    let kategori = null;
    if (data.kategoriId) {
      kategori = await prisma.kategori.findUnique({
        where: { id: data.kategoriId },
        select: { slug: true },
      });
      if (!kategori) details.kategoriId = "Kategori tidak ditemukan.";
    }

    if (Object.keys(details).length > 0) {
      return errorResponse("Periksa kembali data produk.", 400, details);
    }

    // Aturan keras: Alat & Bahan bukan handmade dan tidak bisa custom
    if (kategori.slug === SLUG_ALAT_BAHAN) {
      data.isHandmade = false;
      data.bisaCustom = false;
    }

    // Diulang jika request lain lebih dulu memakai slug yang sama
    for (let percobaan = 1; ; percobaan += 1) {
      const slug = await buatSlugUnik(data.nama);
      try {
        const produk = await prisma.produk.create({
          data: { ...data, slug },
          include: PRODUK_INCLUDE,
        });
        return NextResponse.json(
          { data: produk, message: "Produk berhasil ditambahkan" },
          { status: 201 },
        );
      } catch (error) {
        if (error?.code !== "P2002" || percobaan >= MAX_PERCOBAAN_SLUG) {
          throw error;
        }
      }
    }
  } catch (error) {
    if (error?.code === "P2002") {
      return errorResponse("Nama produk sedang dipakai. Silakan coba lagi.", 400);
    }
    // Kategori terhapus tepat setelah dicek
    if (error?.code === "P2003") {
      return errorResponse("Periksa kembali data produk.", 400, {
        kategoriId: "Kategori tidak ditemukan.",
      });
    }
    console.error("POST /api/produk:", error);
    return errorResponse("Produk gagal ditambahkan. Silakan coba lagi.", 500);
  }
}