import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

const MAX_NAMA = 50;
const MAX_DESKRIPSI = 500;
const MAX_URUTAN = 2147483647; // batas tipe Int di PostgreSQL
// Aturan produk Alat & Bahan bergantung pada slug ini, jadi tidak boleh diganti
const SLUG_TERKUNCI = "alat-dan-bahan";
const PESAN_MASIH_DIPAKAI =
  "Kategori tidak dapat dihapus karena masih memiliki produk";

const KATEGORI_SELECT = {
  id: true,
  nama: true,
  slug: true,
  deskripsi: true,
  urutan: true,
  _count: { select: { produk: true } },
};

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

function notFoundResponse() {
  return errorResponse("Kategori tidak ditemukan.", 404);
}

function findKategori(id) {
  return prisma.kategori.findUnique({
    where: { id },
    select: KATEGORI_SELECT,
  });
}

// Hanya field yang dikirim yang divalidasi dan diubah
function validatePerubahan(body) {
  const data = {};
  const details = {};

  if (body.nama !== undefined) {
    const nama =
      typeof body.nama === "string"
        ? body.nama.trim().replace(/\s+/g, " ")
        : "";
    if (!nama) {
      details.nama = "Nama kategori wajib diisi.";
    } else if (nama.length > MAX_NAMA) {
      details.nama = `Nama kategori maksimal ${MAX_NAMA} karakter.`;
    } else {
      data.nama = nama;
    }
  }

  // Slug tidak ikut berubah saat nama diganti, agar tautan lama tetap jalan
  if (body.slug !== undefined) {
    const slug = typeof body.slug === "string" ? slugify(body.slug) : "";
    if (!slug) {
      details.slug = "Slug harus mengandung huruf atau angka.";
    } else if (slug.length > MAX_NAMA * 2) {
      details.slug = `Slug maksimal ${MAX_NAMA * 2} karakter.`;
    } else {
      data.slug = slug;
    }
  }

  if (body.deskripsi !== undefined) {
    const deskripsi = body.deskripsi ?? "";
    if (typeof deskripsi !== "string") {
      details.deskripsi = "Deskripsi harus berupa teks.";
    } else if (deskripsi.trim().length > MAX_DESKRIPSI) {
      details.deskripsi = `Deskripsi maksimal ${MAX_DESKRIPSI} karakter.`;
    } else {
      data.deskripsi = deskripsi.trim() || null;
    }
  }

  if (body.urutan !== undefined) {
    const { urutan } = body;
    if (!Number.isInteger(urutan) || urutan < 0 || urutan > MAX_URUTAN) {
      details.urutan = "Urutan harus berupa angka bulat 0 atau lebih.";
    } else {
      data.urutan = urutan;
    }
  }

  return { data, details };
}

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const kategori = await findKategori(id);
    if (!kategori) return notFoundResponse();

    return NextResponse.json({ data: kategori });
  } catch (error) {
    console.error("GET /api/kategori/[id]:", error);
    return errorResponse("Kategori gagal dimuat. Silakan coba lagi.", 500);
  }
}

export async function PATCH(request, { params }) {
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

    const { id } = await params;
    const current = await findKategori(id);
    if (!current) return notFoundResponse();

    const { data, details } = validatePerubahan(body);
    if (current.slug === SLUG_TERKUNCI && data.slug && data.slug !== current.slug) {
      details.slug = "Slug kategori Alat & Bahan tidak boleh diubah.";
    }
    if (Object.keys(details).length > 0) {
      return errorResponse("Periksa kembali data kategori.", 400, details);
    }
    if (Object.keys(data).length === 0) {
      return errorResponse("Tidak ada data yang diubah.", 400);
    }

    const others = await prisma.kategori.findMany({
      where: { id: { not: id } },
      select: { nama: true, slug: true },
    });
    const duplicates = {};
    if (
      data.nama &&
      others.some((k) => k.nama.toLowerCase() === data.nama.toLowerCase())
    ) {
      duplicates.nama = "Nama kategori sudah dipakai.";
    }
    if (data.slug && others.some((k) => k.slug === data.slug)) {
      duplicates.slug = "Slug kategori sudah dipakai.";
    }
    if (Object.keys(duplicates).length > 0) {
      return errorResponse("Kategori sudah ada.", 400, duplicates);
    }

    const kategori = await prisma.kategori.update({
      where: { id },
      data,
      select: KATEGORI_SELECT,
    });

    return NextResponse.json({
      data: kategori,
      message: "Kategori berhasil diperbarui",
    });
  } catch (error) {
    if (error?.code === "P2002") {
      return errorResponse("Kategori sudah ada.", 400);
    }
    if (error?.code === "P2025") return notFoundResponse();
    console.error("PATCH /api/kategori/[id]:", error);
    return errorResponse("Kategori gagal diperbarui. Silakan coba lagi.", 500);
  }
}

export async function DELETE(request, { params }) {
  try {
    const { error: authError } = await requireAdmin(request);
    if (authError) return authError;

    const { id } = await params;
    const kategori = await findKategori(id);
    if (!kategori) return notFoundResponse();

    const jumlahProduk = await prisma.produk.count({
      where: { kategoriId: id },
    });
    if (jumlahProduk > 0) {
      return errorResponse(PESAN_MASIH_DIPAKAI, 400);
    }

    await prisma.kategori.delete({ where: { id } });

    return NextResponse.json({
      data: { id },
      message: "Kategori berhasil dihapus",
    });
  } catch (error) {
    // Produk ditambahkan tepat setelah dihitung (onDelete: Restrict)
    if (error?.code === "P2003") {
      return errorResponse(PESAN_MASIH_DIPAKAI, 400);
    }
    if (error?.code === "P2025") return notFoundResponse();
    console.error("DELETE /api/kategori/[id]:", error);
    return errorResponse("Kategori gagal dihapus. Silakan coba lagi.", 500);
  }
}