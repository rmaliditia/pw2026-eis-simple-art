import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin, requireAuth } from "@/lib/session";

const VALID_STATUS_PESANAN = new Set([
  "MENUNGGU_PEMBAYARAN",
  "LUNAS",
  "DIKEMAS",
  "DIKIRIM",
  "SELESAI",
  "DIBATALKAN",
  "KADALUARSA",
]);

const KODE_PROVINSI_REGEX = /^[A-Z0-9_-]{1,20}$/;
const NO_HP_REGEX = /^[0-9+\-\s()]{8,20}$/;
const BATAS_BAYAR_MS = 24 * 60 * 60 * 1000;
const MAX_KERANJANG_ITEMS = 100;
const MAX_CREATE_RETRIES = 3;

const isMidtransProd = process.env.MIDTRANS_IS_PRODUCTION === "true";
const MIDTRANS_SNAP_URL = isMidtransProd
  ? "https://app.midtrans.com/snap/v1/transactions"
  : "https://app.sandbox.midtrans.com/snap/v1/transactions";
const MIDTRANS_API_URL = isMidtransProd
  ? "https://api.midtrans.com/v2"
  : "https://api.sandbox.midtrans.com/v2";

const pesananSelect = {
  id: true,
  kodePesanan: true,
  userId: true,
  tarifOngkirId: true,
  namaPenerima: true,
  noHpPenerima: true,
  kodeProvinsi: true,
  provinsi: true,
  kodeKota: true,
  kota: true,
  alamatLengkap: true,
  catatanPembeli: true,
  subtotal: true,
  ongkosKirim: true,
  totalBayar: true,
  status: true,
  snapToken: true,
  snapRedirectUrl: true,
  metodePembayaran: true,
  midtransTransactionId: true,
  stokDikurangi: true,
  kurir: true,
  nomorResi: true,
  paidAt: true,
  shippedAt: true,
  completedAt: true,
  createdAt: true,
  updatedAt: true,
  tarifOngkir: {
    select: {
      id: true,
      kodeProvinsi: true,
      namaProvinsi: true,
      tarifFlat: true,
      estimasiHari: true,
    },
  },
  detailPesanan: {
    select: {
      id: true,
      produkId: true,
      namaProdukSnapshot: true,
      hargaSnapshot: true,
      gambarUrlSnapshot: true,
      isHandmadeSnapshot: true,
      jumlah: true,
      subtotalItem: true,
      pilihanWarna: true,
      catatanCustom: true,
    },
    orderBy: { createdAt: "asc" },
  },
};

class AppApiError extends Error {
  constructor(message, status = 400, details = undefined) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function getMidtransAuthHeader() {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) return null;
  return `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`;
}

function generateKodePesanan() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `ESA-${y}${m}${d}-${rand}`;
}

async function fetchMidtransTransactionStatus(kodePesanan) {
  const authHeader = getMidtransAuthHeader();
  if (!authHeader) return { skipped: true };

  try {
    const res = await fetch(
      `${MIDTRANS_API_URL}/${encodeURIComponent(kodePesanan)}/status`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: authHeader,
        },
        cache: "no-store",
      },
    );

    if (res.status === 404) {
      return { found: false };
    }

    const data = await res.json().catch(() => null);
    if (data?.status_code === "404") {
      return { found: false };
    }

    if (!res.ok || !data) {
      return { error: true };
    }

    return { found: true, data };
  } catch {
    return { error: true };
  }
}

/**
 * Sinkronisasi pesanan MENUNGGU_PEMBAYARAN yang sudah lewat 24 jam
 * ke Midtrans Get Status API:
 * - settlement / capture(accept) -> LUNAS
 * - expire / cancel / deny / tidak ditemukan -> KADALUARSA + restock atomik
 */
async function syncPendingOrders(scopeWhere = {}) {
  if (!getMidtransAuthHeader()) return;

  const nowMs = Date.now();
  const pendingCandidates = await prisma.pesanan.findMany({
    where: {
      ...scopeWhere,
      status: "MENUNGGU_PEMBAYARAN",
    },
    select: {
      id: true,
      kodePesanan: true,
      createdAt: true,
      stokDikurangi: true,
      metodePembayaran: true,
      midtransTransactionId: true,
      detailPesanan: {
        select: {
          produkId: true,
          jumlah: true,
        },
      },
    },
    take: 20,
    orderBy: { createdAt: "desc" },
  });

  for (const order of pendingCandidates) {
    const statusRes = await fetchMidtransTransactionStatus(order.kodePesanan);
    if (statusRes.skipped || statusRes.error) continue;

    const txStatus = statusRes.data?.transaction_status;
    const fraudStatus = statusRes.data?.fraud_status;

    const isPaid =
      statusRes.found &&
      (txStatus === "settlement" ||
        (txStatus === "capture" && fraudStatus === "accept"));

    if (isPaid) {
      await prisma.$transaction(async (tx) => {
        await tx.pesanan.updateMany({
          where: { id: order.id, status: "MENUNGGU_PEMBAYARAN" },
          data: {
            status: "LUNAS",
            paidAt: new Date(),
            metodePembayaran:
              statusRes.data?.payment_type || order.metodePembayaran,
            midtransTransactionId:
              statusRes.data?.transaction_id || order.midtransTransactionId,
          },
        });
      });
      continue;
    }

    const isOver24Hours =
      nowMs - new Date(order.createdAt).getTime() > BATAS_BAYAR_MS;
    const isCanceledOrExpiredAtMidtrans =
      statusRes.found && ["expire", "cancel", "deny"].includes(txStatus);

    // Hanya tandai KADALUARSA jika lewat 24 jam atau memang expire/cancel/deny di Midtrans
    if (isCanceledOrExpiredAtMidtrans || (isOver24Hours && !statusRes.found)) {
      await prisma.$transaction(async (tx) => {
        const updated = await tx.pesanan.updateMany({
          where: { id: order.id, status: "MENUNGGU_PEMBAYARAN" },
          data: {
            status: "KADALUARSA",
            stokDikurangi: false,
          },
        });

        if (updated.count > 0 && order.stokDikurangi) {
          for (const detail of order.detailPesanan) {
            if (!detail.produkId) continue;
            await tx.produk.updateMany({
              where: { id: detail.produkId },
              data: { stok: { increment: detail.jumlah } },
            });
          }
        }
      });
    }
  }
}

export async function GET(request) {
  try {
    const { session, error } = await requireAuth(request);
    if (error) return error;

    const admin = isAdmin(session.user);
    const searchParams = request.nextUrl.searchParams;

    const cari = (searchParams.get("cari") || "").trim();
    const rawStatus = (searchParams.get("status") || "").trim().toUpperCase();

    if (rawStatus && !VALID_STATUS_PESANAN.has(rawStatus)) {
      return NextResponse.json(
        {
          error: "Status pesanan tidak valid.",
          details: { status: "Nilai status pesanan tidak dikenali" },
        },
        { status: 400 },
      );
    }

    const rawPage = Number.parseInt(searchParams.get("page") || "1", 10);
    const rawLimit = Number.parseInt(searchParams.get("limit") || "10", 10);
    const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
    const limit =
      Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 50) : 10;

    // Sinkronisasi pesanan kedaluwarsa 24 jam sebelum membaca daftar
    try {
      await syncExpiredPendingOrders(admin ? {} : { userId: session.user.id });
    } catch (syncError) {
      console.error("Sinkronisasi pesanan kedaluwarsa gagal:", syncError);
    }

    const where = {};
    if (!admin) {
      where.userId = session.user.id;
    }
    if (rawStatus) {
      where.status = rawStatus;
    }
    if (cari) {
      where.OR = [
        { kodePesanan: { contains: cari, mode: "insensitive" } },
        { namaPenerima: { contains: cari, mode: "insensitive" } },
      ];
    }

    const [total, items] = await Promise.all([
      prisma.pesanan.count({ where }),
      prisma.pesanan.findMany({
        where,
        select: admin
          ? {
              ...pesananSelect,
              user: {
                select: { id: true, name: true, email: true, phone: true },
              },
            }
          : pesananSelect,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return NextResponse.json(
      {
        data: items,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("GET /api/pesanan error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar pesanan." },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const { session, error } = await requireAuth(request);
    if (error) return error;

    const midtransAuth = getMidtransAuthHeader();
    if (!midtransAuth) {
      return NextResponse.json(
        { error: "Konfigurasi pembayaran Midtrans belum tersedia." },
        { status: 500 },
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Format data permintaan tidak valid." },
        { status: 400 },
      );
    }

    const {
      keranjangItemIds,
      namaPenerima,
      noHpPenerima,
      kodeProvinsi,
      provinsi,
      kodeKota,
      kota,
      alamatLengkap,
      catatanPembeli = "",
    } = body || {};

    const details = {};

    if (!Array.isArray(keranjangItemIds) || keranjangItemIds.length === 0) {
      details.keranjangItemIds =
        "Pilih minimal 1 item keranjang untuk checkout";
    }

    const normalizedItemIds = Array.isArray(keranjangItemIds)
      ? Array.from(
          new Set(
            keranjangItemIds
              .filter((id) => typeof id === "string")
              .map((id) => id.trim())
              .filter(Boolean),
          ),
        )
      : [];

    if (
      normalizedItemIds.length === 0 ||
      normalizedItemIds.length > MAX_KERANJANG_ITEMS
    ) {
      details.keranjangItemIds =
        details.keranjangItemIds ||
        `Maksimal ${MAX_KERANJANG_ITEMS} item valid dalam satu pesanan`;
    }

    const cleanNama =
      typeof namaPenerima === "string" ? namaPenerima.trim() : "";
    if (!cleanNama || cleanNama.length > 100) {
      details.namaPenerima =
        "Nama penerima wajib diisi (maksimal 100 karakter)";
    }

    const cleanNoHp =
      typeof noHpPenerima === "string" ? noHpPenerima.trim() : "";
    if (!cleanNoHp || !NO_HP_REGEX.test(cleanNoHp)) {
      details.noHpPenerima = "Nomor HP penerima tidak valid (8-20 karakter)";
    }

    const cleanKodeProvinsi =
      typeof kodeProvinsi === "string" ? kodeProvinsi.trim().toUpperCase() : "";
    if (!cleanKodeProvinsi || !KODE_PROVINSI_REGEX.test(cleanKodeProvinsi)) {
      details.kodeProvinsi = "Kode provinsi tidak valid";
    }

    const cleanProvinsi = typeof provinsi === "string" ? provinsi.trim() : "";
    if (!cleanProvinsi || cleanProvinsi.length > 100) {
      details.provinsi = "Nama provinsi wajib diisi";
    }

    const cleanKodeKota = typeof kodeKota === "string" ? kodeKota.trim() : "";
    if (!cleanKodeKota || cleanKodeKota.length > 20) {
      details.kodeKota = "Kode kota/kabupaten wajib diisi";
    }

    const cleanKota = typeof kota === "string" ? kota.trim() : "";
    if (!cleanKota || cleanKota.length > 100) {
      details.kota = "Nama kota/kabupaten wajib diisi";
    }

    const cleanAlamat =
      typeof alamatLengkap === "string" ? alamatLengkap.trim() : "";
    if (cleanAlamat.length < 5 || cleanAlamat.length > 500) {
      details.alamatLengkap = "Alamat lengkap wajib diisi (5-500 karakter)";
    }

    if (catatanPembeli !== null && typeof catatanPembeli !== "string") {
      details.catatanPembeli = "Catatan pembeli harus berupa teks";
    }
    const cleanCatatan =
      typeof catatanPembeli === "string" ? catatanPembeli.trim() : "";
    if (cleanCatatan.length > 500) {
      details.catatanPembeli = "Catatan pembeli maksimal 500 karakter";
    }

    if (Object.keys(details).length > 0) {
      return NextResponse.json(
        {
          error: "Data checkout belum lengkap atau tidak valid.",
          details,
        },
        { status: 400 },
      );
    }

    // Sinkronkan pesanan kedaluwarsa milik user terlebih dahulu agar stok yang menggantung kembali tersedia
    try {
      await syncExpiredPendingOrders({ userId: session.user.id });
    } catch (syncError) {
      console.error("Sinkronisasi pesanan user gagal:", syncError);
    }

    const keranjangItems = await prisma.keranjangItem.findMany({
      where: { id: { in: normalizedItemIds } },
      select: {
        id: true,
        userId: true,
        produkId: true,
        jumlah: true,
        pilihanWarna: true,
        catatanCustom: true,
        produk: {
          select: {
            id: true,
            nama: true,
            harga: true,
            stok: true,
            gambarUrl: true,
            isHandmade: true,
            bisaCustom: true,
            isAktif: true,
          },
        },
      },
    });

    if (keranjangItems.length !== normalizedItemIds.length) {
      return NextResponse.json(
        { error: "Sebagian atau seluruh item keranjang tidak ditemukan." },
        { status: 404 },
      );
    }

    const hasForeignItem = keranjangItems.some(
      (item) => item.userId !== session.user.id,
    );
    if (hasForeignItem) {
      return NextResponse.json(
        {
          error: "Akses ditolak. Terdapat item keranjang yang bukan milikmu.",
        },
        { status: 403 },
      );
    }

    // Hitung total qty per produk (mengantisipasi beberapa varian warna/custom dari produk sama)
    const qtyPerProduk = new Map();
    for (const item of keranjangItems) {
      if (!item.produk || !item.produk.isAktif) {
        return NextResponse.json(
          {
            error: `Produk "${item.produk?.nama || "pilihan"}" sedang tidak tersedia.`,
          },
          { status: 400 },
        );
      }

      if (!Number.isInteger(item.jumlah) || item.jumlah < 1) {
        return NextResponse.json(
          { error: `Jumlah item "${item.produk.nama}" tidak valid.` },
          { status: 400 },
        );
      }

      const nextQty = (qtyPerProduk.get(item.produkId) || 0) + item.jumlah;
      qtyPerProduk.set(item.produkId, nextQty);

      if (nextQty > item.produk.stok) {
        return NextResponse.json(
          {
            error: `Stok "${item.produk.nama}" tidak mencukupi (tersisa ${item.produk.stok} pcs).`,
          },
          { status: 400 },
        );
      }
    }

    // Kalkulasi tarif ongkir di server (sama dengan GET /api/ongkir + fallback DEFAULT)
    let tarif = await prisma.tarifOngkir.findUnique({
      where: { kodeProvinsi: cleanKodeProvinsi },
      select: {
        id: true,
        kodeProvinsi: true,
        namaProvinsi: true,
        tarifFlat: true,
      },
    });

    if (!tarif && cleanKodeProvinsi !== "DEFAULT") {
      tarif = await prisma.tarifOngkir.findUnique({
        where: { kodeProvinsi: "DEFAULT" },
        select: {
          id: true,
          kodeProvinsi: true,
          namaProvinsi: true,
          tarifFlat: true,
        },
      });
    }

    if (!tarif) {
      return NextResponse.json(
        { error: "Tarif ongkir belum tersedia." },
        { status: 400 },
      );
    }

    // Hitung subtotal, ongkos kirim, dan totalBayar sepenuhnya di server
    const subtotal = keranjangItems.reduce(
      (sum, item) => sum + item.produk.harga * item.jumlah,
      0,
    );
    const ongkosKirim = tarif.tarifFlat;
    const totalBayar = subtotal + ongkosKirim;

    if (subtotal <= 0 || totalBayar <= 0) {
      return NextResponse.json(
        { error: "Total pembayaran tidak valid." },
        { status: 400 },
      );
    }

    // Transaksi atomik: reserve stok + buat Pesanan & DetailPesanan + hapus keranjang terpilih
    let createdPesanan = null;
    for (let attempt = 0; attempt < MAX_CREATE_RETRIES; attempt += 1) {
      const kodePesanan = generateKodePesanan();
      try {
        createdPesanan = await prisma.$transaction(async (tx) => {
          for (const [produkId, requiredQty] of qtyPerProduk.entries()) {
            const reserved = await tx.produk.updateMany({
              where: {
                id: produkId,
                isAktif: true,
                stok: { gte: requiredQty },
              },
              data: {
                stok: { decrement: requiredQty },
              },
            });

            if (reserved.count === 0) {
              throw new AppApiError(
                "Stok salah satu produk baru saja habis atau tidak mencukupi.",
                400,
              );
            }
          }

          const pesanan = await tx.pesanan.create({
            data: {
              kodePesanan,
              userId: session.user.id,
              tarifOngkirId: tarif.id,
              namaPenerima: cleanNama,
              noHpPenerima: cleanNoHp,
              kodeProvinsi: cleanKodeProvinsi,
              provinsi: cleanProvinsi,
              kodeKota: cleanKodeKota,
              kota: cleanKota,
              alamatLengkap: cleanAlamat,
              catatanPembeli: cleanCatatan || null,
              subtotal,
              ongkosKirim,
              totalBayar,
              status: "MENUNGGU_PEMBAYARAN",
              stokDikurangi: true,
              detailPesanan: {
                create: keranjangItems.map((item) => ({
                  produkId: item.produkId,
                  namaProdukSnapshot: item.produk.nama,
                  hargaSnapshot: item.produk.harga,
                  gambarUrlSnapshot: item.produk.gambarUrl,
                  isHandmadeSnapshot: item.produk.isHandmade,
                  jumlah: item.jumlah,
                  subtotalItem: item.produk.harga * item.jumlah,
                  pilihanWarna: item.pilihanWarna || null,
                  catatanCustom: item.produk.bisaCustom
                    ? item.catatanCustom || null
                    : null,
                })),
              },
            },
            select: pesananSelect,
          });

          await tx.keranjangItem.deleteMany({
            where: {
              id: { in: normalizedItemIds },
              userId: session.user.id,
            },
          });

          return pesanan;
        });
        break;
      } catch (txError) {
        if (txError instanceof AppApiError) {
          return NextResponse.json(
            { error: txError.message, details: txError.details },
            { status: txError.status },
          );
        }

        if (txError?.code === "P2002" && attempt < MAX_CREATE_RETRIES - 1) {
          continue;
        }

        throw txError;
      }
    }

    // Panggil Midtrans Snap API di luar $transaction agar koneksi pool DB tidak tertahan
    const itemDetails = [
      ...createdPesanan.detailPesanan.map((detail) => ({
        id: detail.produkId || detail.id,
        price: detail.hargaSnapshot,
        quantity: detail.jumlah,
        name: detail.namaProdukSnapshot.slice(0, 50),
      })),
      {
        id: "ONGKIR",
        price: ongkosKirim,
        quantity: 1,
        name: `Ongkos Kirim (${cleanProvinsi})`.slice(0, 50),
      },
    ];

    let snapData = null;
    let snapOk = false;

    const appOrigin =
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.BETTER_AUTH_URL ||
      request.nextUrl.origin;

    try {
      const snapResponse = await fetch(MIDTRANS_SNAP_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: midtransAuth,
        },
        body: JSON.stringify({
          transaction_details: {
            order_id: createdPesanan.kodePesanan,
            gross_amount: totalBayar,
          },
          item_details: itemDetails,
          customer_details: {
            first_name: cleanNama,
            email: session.user.email,
            phone: cleanNoHp,
          },
          expiry: {
            unit: "hour",
            duration: 24,
          },
          callbacks: {
            finish: `${appOrigin}/pesanan`,
          },
        }),
      });

      snapData = await snapResponse.json().catch(() => null);
      snapOk = snapResponse.ok && Boolean(snapData?.token);
    } catch (fetchErr) {
      console.error("Midtrans Snap fetch error:", fetchErr);
      snapOk = false;
    }

    // Kompensasi rollback jika Midtrans gagal: kembalikan stok, pulihkan keranjang, hapus pesanan menggantung
    if (!snapOk) {
      console.error("Midtrans Snap error response:", snapData);
      try {
        await prisma.$transaction(async (tx) => {
          for (const [produkId, reservedQty] of qtyPerProduk.entries()) {
            await tx.produk.updateMany({
              where: { id: produkId },
              data: { stok: { increment: reservedQty } },
            });
          }

          await tx.keranjangItem.createMany({
            data: keranjangItems.map((item) => ({
              userId: session.user.id,
              produkId: item.produkId,
              jumlah: item.jumlah,
              pilihanWarna: item.pilihanWarna || "",
              catatanCustom: item.produk.bisaCustom
                ? item.catatanCustom || ""
                : "",
            })),
            skipDuplicates: true,
          });

          await tx.pesanan.delete({
            where: { id: createdPesanan.id },
          });
        });
      } catch (rollbackErr) {
        console.error(
          "Kompensasi rollback pesanan gagal untuk:",
          createdPesanan.kodePesanan,
          rollbackErr,
        );
      }

      return NextResponse.json(
        {
          error:
            "Gagal membuat sesi pembayaran Midtrans. Silakan coba beberapa saat lagi.",
        },
        { status: 500 },
      );
    }

    const updatedPesanan = await prisma.pesanan.update({
      where: { id: createdPesanan.id },
      data: {
        snapToken: snapData.token,
        snapRedirectUrl: snapData.redirect_url || null,
      },
      select: pesananSelect,
    });

    return NextResponse.json(
      {
        data: updatedPesanan,
        message: "Pesanan berhasil dibuat",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/pesanan error:", error);
    return NextResponse.json(
      { error: "Gagal memproses pesanan." },
      { status: 500 },
    );
  }
}
