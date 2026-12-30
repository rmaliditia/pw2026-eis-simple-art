import { NextResponse } from "next/server";
import {
  buildKategoriOrderBy,
  buildKategoriWhere,
  parseSortKategori,
  parseStatusFilter,
} from "@/components/dashboard/categoryUtils";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;
const MAX_NAMA = 50;
const MAX_DESKRIPSI = 500;
const MAX_URUTAN = 2147483647; // batas tipe Int di PostgreSQL

const KATEGORI_SELECT = {
  id: true,
  nama: true,
  slug: true,
  deskripsi: true,
  urutan: true,
  _count: { select: { produk: true } },
};

function parsePositiveInt(value, fallback) {
  if (!value || !/^\d+$/.test(value)) return fallback;
  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 ? number : fallback;
}

// "Alat & Bahan" -> "alat-dan-bahan"
function slugify(text) {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " dan ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function errorResponse(error, status, details) {
  return NextResponse.json(
    details ? { error, details } : { error },
    { status },
  );
}

function validateKategori(body) {
  const details = {};

  const nama =
    typeof body.nama === "string" ? body.nama.trim().replace(/\s+/g, " ") : "";
  if (!nama) {
    details.nama = "Nama kategori wajib diisi.";
  } else if (nama.length > MAX_NAMA) {
    details.nama = `Nama kategori maksimal ${MAX_NAMA} karakter.`;
  }

  let slug = "";
  const rawSlug = body.slug ?? "";
  if (typeof rawSlug !== "string") {
    details.slug = "Slug harus berupa teks.";
  } else {
    slug = slugify(rawSlug.trim() || nama);
    // Jika nama sudah bermasalah, cukup tampilkan error pada nama
    if (!slug && !details.nama) {
      details.slug = "Slug harus mengandung huruf atau angka.";
    } else if (slug.length > MAX_NAMA * 2) {
      details.slug = `Slug maksimal ${MAX_NAMA * 2} karakter.`;
    }
  }

  let deskripsi = null;
  const rawDeskripsi = body.deskripsi ?? "";
  if (typeof rawDeskripsi !== "string") {
    details.deskripsi = "Deskripsi harus berupa teks.";
  } else if (rawDeskripsi.trim().length > MAX_DESKRIPSI) {
    details.deskripsi = `Deskripsi maksimal ${MAX_DESKRIPSI} karakter.`;
  } else {
    deskripsi = rawDeskripsi.trim() || null;
  }

  const urutan = body.urutan ?? 0;
  if (!Number.isInteger(urutan) || urutan < 0 || urutan > MAX_URUTAN) {
    details.urutan = "Urutan harus berupa angka bulat 0 atau lebih.";
  }

  return { data: { nama, slug, deskripsi, urutan }, details };
}

export async function GET(request) {
  try {
    const { searchParams } = request.nextUrl;
    const cari = searchParams.get("cari")?.trim() ?? "";
    const status = parseStatusFilter(searchParams.get("status"));
    const sort = parseSortKategori(searchParams.get("sort"));
    const page = parsePositiveInt(searchParams.get("page"), DEFAULT_PAGE);
    const limit = Math.min(
      parsePositiveInt(searchParams.get("limit"), DEFAULT_LIMIT),
      MAX_LIMIT,
    );

    const where = buildKategoriWhere({ cari, status });
    const orderBy = buildKategoriOrderBy(sort);

    const [data, total] = await prisma.$transaction([
      prisma.kategori.findMany({
        where,
        select: KATEGORI_SELECT,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.kategori.count({ where }),
    ]);

    return NextResponse.json({
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("GET /api/kategori:", error);
    return errorResponse("Daftar kategori gagal dimuat. Silakan coba lagi.", 500);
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

    const { data, details } = validateKategori(body);
    if (Object.keys(details).length > 0) {
      return errorResponse("Periksa kembali data kategori.", 400, details);
    }

    // Jumlah kategori sedikit, jadi aman dibandingkan di server
    const existing = await prisma.kategori.findMany({
      select: { nama: true, slug: true },
    });
    const duplicates = {};
    if (existing.some((k) => k.nama.toLowerCase() === data.nama.toLowerCase())) {
      duplicates.nama = "Nama kategori sudah dipakai.";
    }
    if (existing.some((k) => k.slug === data.slug)) {
      duplicates.slug = "Slug kategori sudah dipakai.";
    }
    if (Object.keys(duplicates).length > 0) {
      return errorResponse("Kategori sudah ada.", 400, duplicates);
    }

    const kategori = await prisma.kategori.create({
      data,
      select: KATEGORI_SELECT,
    });

    return NextResponse.json(
      { data: kategori, message: "Kategori berhasil ditambahkan" },
      { status: 201 },
    );
  } catch (error) {
    // Dua request bersamaan bisa lolos pengecekan di atas
    if (error?.code === "P2002") {
      return errorResponse("Kategori sudah ada.", 400);
    }
    console.error("POST /api/kategori:", error);
    return errorResponse("Kategori gagal ditambahkan. Silakan coba lagi.", 500);
  }
}