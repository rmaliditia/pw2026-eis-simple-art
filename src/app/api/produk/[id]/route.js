import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession, isAdmin, requireAdmin } from "@/lib/session";
import {
  deleteFromSupabaseStorage,
  extractSupabaseObjectPath,
} from "@/lib/supabase-storage";

const BUCKET = "produk";
const SLUG_ALAT_BAHAN = "alat-dan-bahan";
const MAX_INT = 2147483647; // batas tipe Int di PostgreSQL

const MAX_NAMA = 150;
const MAX_DESKRIPSI = 5000;
const MAX_SPESIFIKASI = 100; // bahanBenang & ukuran
const MAX_PERAWATAN = 1000;
const MAX_GALERI = 10;
const MAX_WARNA = 20;
const MAX_NAMA_WARNA = 50;
const MAX_HARI_PO = 365;

const PRODUK_INCLUDE = {
  kategori: { select: { id: true, nama: true, slug: true } },
};

const TEKS_OPSIONAL = [
  ["bahanBenang", "Bahan benang", MAX_SPESIFIKASI],
  ["ukuran", "Ukuran", MAX_SPESIFIKASI],
  ["caraPerawatan", "Cara perawatan", MAX_PERAWATAN],
];

function errorResponse(error, status, details) {
  return NextResponse.json(details ? { error, details } : { error }, {
    status,
  });
}

function notFoundResponse() {
  return errorResponse("Produk tidak ditemukan.", 404);
}

function findProduk(id) {
  return prisma.produk.findUnique({ where: { id }, include: PRODUK_INCLUDE });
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

// URL dan path foto utama harus dikirim berpasangan
function validateFotoUtama(body, data, details) {
  if (body.gambarUrl === undefined && body.gambarPath === undefined) return;

  if (body.gambarUrl === undefined || body.gambarPath === undefined) {
    details.gambarUrl = "gambarUrl dan gambarPath harus dikirim bersamaan.";
    return;
  }

  const gambarUrl =
    typeof body.gambarUrl === "string" ? body.gambarUrl.trim() : "";
  const gambarPath = body.gambarPath || null;

  if (!isImageUrl(gambarUrl)) {
    details.gambarUrl = "URL foto utama tidak valid.";
  } else if (gambarPath !== null && !isPathSesuaiUrl(gambarPath, gambarUrl)) {
    details.gambarPath = "Path foto utama tidak sesuai dengan URL-nya.";
  } else {
    data.gambarUrl = gambarUrl;
    data.gambarPath = gambarPath;
  }
}

function validateGaleri(body, data, details) {
  const { galeriUrl, galeriPath } = body;
  if (galeriUrl === undefined && galeriPath === undefined) return;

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
  } else {
    data.galeriUrl = galeriUrl;
    data.galeriPath = galeriPath;
  }
}

// Hanya field yang dikirim dan diizinkan yang diubah. Slug sengaja tetap.
function validatePerubahan(body) {
  const data = {};
  const details = {};

  if (body.kategoriId !== undefined) {
    const kategoriId =
      typeof body.kategoriId === "string" ? body.kategoriId.trim() : "";
    if (!kategoriId) details.kategoriId = "Kategori wajib dipilih.";
    else data.kategoriId = kategoriId;
  }

  if (body.nama !== undefined) {
    const nama =
      typeof body.nama === "string"
        ? body.nama.trim().replace(/\s+/g, " ")
        : "";
    if (!nama) details.nama = "Nama produk wajib diisi.";
    else if (nama.length > MAX_NAMA) {
      details.nama = `Nama produk maksimal ${MAX_NAMA} karakter.`;
    } else data.nama = nama;
  }

  if (body.deskripsi !== undefined) {
    const deskripsi =
      typeof body.deskripsi === "string" ? body.deskripsi.trim() : "";
    if (!deskripsi) details.deskripsi = "Deskripsi wajib diisi.";
    else if (deskripsi.length > MAX_DESKRIPSI) {
      details.deskripsi = `Deskripsi maksimal ${MAX_DESKRIPSI} karakter.`;
    } else data.deskripsi = deskripsi;
  }

  if (body.harga !== undefined) {
    const { harga } = body;
    if (!Number.isInteger(harga) || harga <= 0 || harga > MAX_INT) {
      details.harga = "Harga harus berupa angka bulat lebih dari 0.";
    } else data.harga = harga;
  }

  if (body.stok !== undefined) {
    const { stok } = body;
    if (!Number.isInteger(stok) || stok < 0 || stok > MAX_INT) {
      details.stok = "Stok harus berupa angka bulat 0 atau lebih.";
    } else data.stok = stok;
  }

  if (body.estimasiHariPo !== undefined) {
    const hari = body.estimasiHariPo;
    if (
      hari !== null &&
      (!Number.isInteger(hari) || hari < 1 || hari > MAX_HARI_PO)
    ) {
      details.estimasiHariPo = `Estimasi PO harus 1 sampai ${MAX_HARI_PO} hari, atau dikosongkan.`;
    } else data.estimasiHariPo = hari;
  }

  for (const field of ["isHandmade", "bisaCustom", "isAktif"]) {
    if (body[field] === undefined) continue;
    if (typeof body[field] !== "boolean") {
      details[field] = `${field} harus bernilai true atau false.`;
    } else data[field] = body[field];
  }

  if (body.pilihanWarna !== undefined) {
    const warna = body.pilihanWarna;
    const valid =
      Array.isArray(warna) &&
      warna.length <= MAX_WARNA &&
      warna.every(
        (w) =>
          typeof w === "string" &&
          w.trim() &&
          w.trim().length <= MAX_NAMA_WARNA,
      );
    if (!valid) {
      details.pilihanWarna = `Pilihan warna berupa daftar teks, maksimal ${MAX_WARNA} item.`;
    } else data.pilihanWarna = [...new Set(warna.map((w) => w.trim()))];
  }

  for (const [field, label, max] of TEKS_OPSIONAL) {
    if (body[field] === undefined) continue;
    const raw = body[field] ?? "";
    if (typeof raw !== "string") {
      details[field] = `${label} harus berupa teks.`;
    } else if (raw.trim().length > max) {
      details[field] = `${label} maksimal ${max} karakter.`;
    } else data[field] = raw.trim() || null;
  }

  validateFotoUtama(body, data, details);
  validateGaleri(body, data, details);

  return { data, details };
}

function daftarPath(produk) {
  return [produk.gambarPath, ...(produk.galeriPath ?? [])];
}

// Dipanggil setelah database berhasil diubah. Gagal hapus file hanya dicatat.
async function hapusFoto(paths) {
  // Lewati null, string kosong, path lokal berawalan "/", dan URL eksternal
  const valid = [
    ...new Set(
      paths
        .filter((path) => typeof path === "string")
        .map((path) => path.trim()),
    ),
  ].filter((path) => path && !path.startsWith("/") && !path.includes("://"));
  const hasil = await Promise.allSettled(
    valid.map((objectPath) =>
      deleteFromSupabaseStorage({ bucket: BUCKET, objectPath }),
    ),
  );
  hasil.forEach((item, i) => {
    if (item.status === "rejected") {
      console.error(`Gagal menghapus foto ${valid[i]}:`, item.reason);
    }
  });
}

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const produk = await findProduk(id);
    if (!produk) return notFoundResponse();

    // Produk nonaktif hanya boleh dilihat admin
    if (!produk.isAktif) {
      const session = await getServerSession(request.headers);
      if (!isAdmin(session?.user)) return notFoundResponse();
    }

    return NextResponse.json({ data: produk });
  } catch (error) {
    console.error("GET /api/produk/[id]:", error);
    return errorResponse("Produk gagal dimuat. Silakan coba lagi.", 500);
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
    const current = await findProduk(id);
    if (!current) return notFoundResponse();

    const { data, details } = validatePerubahan(body);

    // Aturan Alat & Bahan mengikuti kategori hasil akhir
    let kategori = current.kategori;
    if (data.kategoriId && data.kategoriId !== current.kategoriId) {
      kategori = await prisma.kategori.findUnique({
        where: { id: data.kategoriId },
        select: { slug: true },
      });
      if (!kategori) details.kategoriId = "Kategori tidak ditemukan.";
    }

    if (Object.keys(details).length > 0) {
      return errorResponse("Periksa kembali data produk.", 400, details);
    }
    if (Object.keys(data).length === 0) {
      return errorResponse("Tidak ada data yang diubah.", 400);
    }

    if (kategori.slug === SLUG_ALAT_BAHAN) {
      data.isHandmade = false;
      data.bisaCustom = false;
    }

    const produk = await prisma.produk.update({
      where: { id },
      data,
      include: PRODUK_INCLUDE,
    });

    // Hapus file lama yang tidak lagi dipakai sebagai foto utama maupun galeri
    const masihDipakai = new Set(daftarPath(produk));
    await hapusFoto(
      daftarPath(current).filter((path) => !masihDipakai.has(path)),
    );

    return NextResponse.json({
      data: produk,
      message: "Produk berhasil diperbarui",
    });
  } catch (error) {
    if (error?.code === "P2025") return notFoundResponse();
    if (error?.code === "P2003") {
      return errorResponse("Periksa kembali data produk.", 400, {
        kategoriId: "Kategori tidak ditemukan.",
      });
    }
    console.error("PATCH /api/produk/[id]:", error);
    return errorResponse("Produk gagal diperbarui. Silakan coba lagi.", 500);
  }
}

export async function DELETE(request, { params }) {
  try {
    const { error: authError } = await requireAdmin(request);
    if (authError) return authError;

    const { id } = await params;
    // DetailPesanan.produkId otomatis menjadi null, item keranjang ikut terhapus
    const produk = await prisma.produk.delete({ where: { id } });

    await hapusFoto(daftarPath(produk));

    return NextResponse.json({
      data: { id },
      message: "Produk berhasil dihapus",
    });
  } catch (error) {
    if (error?.code === "P2025") return notFoundResponse();
    console.error("DELETE /api/produk/[id]:", error);
    return errorResponse("Produk gagal dihapus. Silakan coba lagi.", 500);
  }
}
