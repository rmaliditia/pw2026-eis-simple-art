import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin, requireAuth } from "@/lib/session";
import { kirimEmailStatusPesanan } from "@/lib/email";

const BATAS_KADALUARSA_MS = 24 * 60 * 60 * 1000; // 24 jam
const LAZY_SYNC_BATCH_LIMIT = 15;
const MIDTRANS_TIMEOUT_MS = 15_000;
const MAX_KODE_PESANAN_RETRY = 5;

const KODE_PROVINSI_REGEX = /^[A-Z0-9_-]{1,20}$/;
const NO_HP_REGEX = /^[0-9+\-\s()]{8,20}$/;

const VALID_STATUS_PESANAN = new Set([
  "MENUNGGU_PEMBAYARAN",
  "LUNAS",
  "DIKEMAS",
  "DIKIRIM",
  "SELESAI",
  "DIBATALKAN",
  "KADALUARSA",
]);

const detailPesananSelect = {
  id: true,
  pesananId: true,
  produkId: true,
  namaProdukSnapshot: true,
  hargaSnapshot: true,
  gambarUrlSnapshot: true,
  isHandmadeSnapshot: true,
  jumlah: true,
  subtotalItem: true,
  pilihanWarna: true,
  catatanCustom: true,
  createdAt: true,
};

const pesananBaseSelect = {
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
  kurir: true,
  nomorResi: true,
  paidAt: true,
  shippedAt: true,
  completedAt: true,
  createdAt: true,
  updatedAt: true,
  detailPesanan: {
    select: detailPesananSelect,
    orderBy: { createdAt: "asc" },
  },
};

const pesananAdminSelect = {
  ...pesananBaseSelect,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
    },
  },
};

class OrderFlowError extends Error {
  constructor(message, status = 400, details = undefined) {
    super(message);
    this.name = "OrderFlowError";
    this.status = status;
    this.details = details;
  }
}

function getMidtransConfig() {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim() || "";
  const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";

  return {
    serverKey,
    isProduction,
    snapUrl: isProduction
      ? "https://app.midtrans.com/snap/v1/transactions"
      : "https://app.sandbox.midtrans.com/snap/v1/transactions",
    coreApiBaseUrl: isProduction
      ? "https://api.midtrans.com/v2"
      : "https://api.sandbox.midtrans.com/v2",
  };
}

function buildMidtransAuthHeader(serverKey) {
  return `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`;
}

function truncateText(text, maxLength) {
  const str = String(text ?? "").trim();
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength - 1)}…`;
}

function generateKodePesanan() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === "year")?.value || "2026";
  const month = parts.find((p) => p.type === "month")?.value || "01";
  const day = parts.find((p) => p.type === "day")?.value || "01";
  const randomSuffix = crypto.randomBytes(3).toString("hex").toUpperCase();

  return `ESA-${year}${month}${day}-${randomSuffix}`;
}

async function fetchMidtransStatus(kodePesanan) {
  const { serverKey, coreApiBaseUrl } = getMidtransConfig();
  if (!serverKey) {
    return { skipped: true };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), MIDTRANS_TIMEOUT_MS);

  try {
    const response = await fetch(
      `${coreApiBaseUrl}/${encodeURIComponent(kodePesanan)}/status`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: buildMidtransAuthHeader(serverKey),
        },
        signal: controller.signal,
        cache: "no-store",
      },
    );

    const payload = await response.json().catch(() => null);

    if (response.status === 404 || payload?.status_code === "404") {
      return { ok: true, notFound: true, data: payload };
    }

    if (!response.ok) {
      return { ok: false, status: response.status, data: payload };
    }

    return { ok: true, notFound: false, data: payload };
  } catch (err) {
    console.error(
      `[midtrans] Gagal cek status untuk ${kodePesanan}:`,
      err?.message || err,
    );
    return { ok: false, error: err };
  } finally {
    clearTimeout(timeoutId);
  }
}

async function createMidtransSnapTransaction(pesanan, user) {
  const { serverKey, snapUrl } = getMidtransConfig();
  if (!serverKey) {
    throw new Error("MIDTRANS_SERVER_KEY belum diatur.");
  }

  const itemDetails = pesanan.detailPesanan.map((item) => ({
    id: truncateText(item.produkId || item.id, 50),
    name: truncateText(item.namaProdukSnapshot, 50),
    price: item.hargaSnapshot,
    quantity: item.jumlah,
  }));

  if (pesanan.ongkosKirim > 0) {
    itemDetails.push({
      id: "ONGKIR",
      name: truncateText(`Ongkos Kirim (${pesanan.provinsi})`, 50),
      price: pesanan.ongkosKirim,
      quantity: 1,
    });
  }

  const calculatedGrossAmount = itemDetails.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  if (calculatedGrossAmount !== pesanan.totalBayar) {
    throw new Error("Ketidaksesuaian kalkulasi gross_amount Midtrans.");
  }

  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.BETTER_AUTH_URL ||
    "http://localhost:3000"
  ).replace(/\/+$/, "");

  const body = {
    transaction_details: {
      order_id: pesanan.kodePesanan,
      gross_amount: pesanan.totalBayar,
    },
    item_details: itemDetails,
    customer_details: {
      first_name: truncateText(pesanan.namaPenerima, 50),
      email: user?.email || undefined,
      phone: pesanan.noHpPenerima,
      shipping_address: {
        first_name: truncateText(pesanan.namaPenerima, 50),
        phone: pesanan.noHpPenerima,
        address: truncateText(pesanan.alamatLengkap, 200),
        city: truncateText(pesanan.kota, 50),
        country_code: "IDN",
      },
    },
    callbacks: {
      callbacks: {
        finish: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/pesanan?kode=${kodePesanan}`,
      },
    },
    expiry: {
      unit: "hours",
      duration: 24,
    },
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), MIDTRANS_TIMEOUT_MS);

  try {
    const response = await fetch(snapUrl, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: buildMidtransAuthHeader(serverKey),
      },
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: "no-store",
    });

    const data = await response.json().catch(() => null);

    if (!response.ok || !data?.token) {
      const errorDetail =
        Array.isArray(data?.error_messages) && data.error_messages.length > 0
          ? data.error_messages.join("; ")
          : data?.status_message || `HTTP ${response.status}`;
      throw new Error(`Midtrans Snap gagal: ${errorDetail}`);
    }

    return {
      token: data.token,
      redirectUrl: data.redirect_url || null,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

async function expireAndRestockOrder(orderId, targetStatus) {
  await prisma.$transaction(async (tx) => {
    const order = await tx.pesanan.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        status: true,
        stokDikurangi: true,
        detailPesanan: {
          select: {
            produkId: true,
            jumlah: true,
          },
        },
      },
    });

    if (!order || order.status !== "MENUNGGU_PEMBAYARAN") {
      return;
    }

    const updated = await tx.pesanan.updateMany({
      where: {
        id: order.id,
        status: "MENUNGGU_PEMBAYARAN",
        stokDikurangi: order.stokDikurangi,
      },
      data: {
        status: targetStatus,
        stokDikurangi: false,
      },
    });

    if (updated.count === 0 || !order.stokDikurangi) {
      return;
    }

    for (const detail of order.detailPesanan) {
      if (!detail.produkId) continue;
      await tx.produk.updateMany({
        where: { id: detail.produkId },
        data: { stok: { increment: detail.jumlah } },
      });
    }
  });
}

/**
 * Lazy Sync pesanan MENUNGGU_PEMBAYARAN yang sudah melewati batas 24 jam ke Midtrans Get Status.
 * Tidak melempar error ke pemanggil agar endpoint utama tetap berjalan stabil.
 */
async function syncExpiredPendingOrders({ userId = null } = {}) {
  try {
    const { serverKey } = getMidtransConfig();
    if (!serverKey) return;

    const cutoffDate = new Date(Date.now() - BATAS_KADALUARSA_MS);
    const where = {
      status: "MENUNGGU_PEMBAYARAN",
      createdAt: { lte: cutoffDate },
    };

    if (userId) {
      where.userId = userId;
    }

    const expiredCandidates = await prisma.pesanan.findMany({
      where,
      select: {
        id: true,
        kodePesanan: true,
      },
      orderBy: { createdAt: "asc" },
      take: LAZY_SYNC_BATCH_LIMIT,
    });

    for (const candidate of expiredCandidates) {
      const statusResult = await fetchMidtransStatus(candidate.kodePesanan);
      if (!statusResult.ok) {
        continue;
      }

      if (statusResult.notFound) {
        await expireAndRestockOrder(candidate.id, "KADALUARSA");
        continue;
      }

      const trxStatus = statusResult.data?.transaction_status;
      const fraudStatus = statusResult.data?.fraud_status;

      const isPaid =
        trxStatus === "settlement" ||
        (trxStatus === "capture" && fraudStatus === "accept");

      if (isPaid) {
        const paidAt = statusResult.data?.settlement_time
          ? new Date(statusResult.data.settlement_time)
          : new Date();
        const safePaidAt = Number.isNaN(paidAt.getTime()) ? new Date() : paidAt;

        const updated = await prisma.pesanan.updateMany({
          where: {
            id: candidate.id,
            status: "MENUNGGU_PEMBAYARAN",
          },
          data: {
            status: "LUNAS",
            paidAt: safePaidAt,
            metodePembayaran: statusResult.data?.payment_type || null,
            midtransTransactionId: statusResult.data?.transaction_id || null,
          },
        });

        if (updated.count > 0) {
          const paidOrder = await prisma.pesanan.findUnique({
            where: { id: candidate.id },
            select: pesananAdminSelect,
          });
          if (paidOrder) {
            await kirimEmailStatusPesanan(paidOrder, "LUNAS");
          }
        }
        continue;
      }

      if (trxStatus === "expire") {
        await expireAndRestockOrder(candidate.id, "KADALUARSA");
        continue;
      }

      if (trxStatus === "cancel" || trxStatus === "deny") {
        await expireAndRestockOrder(candidate.id, "DIBATALKAN");
      }
    }
  } catch (err) {
    console.error("[pesanan] Lazy sync kedaluwarsa gagal:", err);
  }
}

async function compensateFailedMidtransOrder(orderId, deletedCartSnapshot) {
  await prisma.$transaction(async (tx) => {
    const order = await tx.pesanan.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        stokDikurangi: true,
        detailPesanan: {
          select: {
            produkId: true,
            jumlah: true,
          },
        },
      },
    });

    if (order) {
      if (order.stokDikurangi) {
        for (const detail of order.detailPesanan) {
          if (!detail.produkId) continue;
          await tx.produk.updateMany({
            where: { id: detail.produkId },
            data: { stok: { increment: detail.jumlah } },
          });
        }
      }

      await tx.pesanan.delete({
        where: { id: order.id },
      });
    }

    if (Array.isArray(deletedCartSnapshot) && deletedCartSnapshot.length > 0) {
      await tx.keranjangItem.createMany({
        data: deletedCartSnapshot.map((item) => ({
          id: item.id,
          userId: item.userId,
          produkId: item.produkId,
          jumlah: item.jumlah,
          pilihanWarna: item.pilihanWarna,
          catatanCustom: item.catatanCustom,
        })),
        skipDuplicates: true,
      });
    }
  });
}

function validatePostPayload(body) {
  const details = {};

  const namaPenerima =
    typeof body?.namaPenerima === "string" ? body.namaPenerima.trim() : "";
  if (!namaPenerima) {
    details.namaPenerima = "Nama penerima wajib diisi";
  } else if (namaPenerima.length > 100) {
    details.namaPenerima = "Nama penerima maksimal 100 karakter";
  }

  const noHpPenerima =
    typeof body?.noHpPenerima === "string" ? body.noHpPenerima.trim() : "";
  if (!noHpPenerima) {
    details.noHpPenerima = "Nomor HP penerima wajib diisi";
  } else if (!NO_HP_REGEX.test(noHpPenerima)) {
    details.noHpPenerima = "Format nomor HP penerima tidak valid";
  }

  const kodeProvinsi =
    typeof body?.kodeProvinsi === "string"
      ? body.kodeProvinsi.trim().toUpperCase()
      : "";
  if (!kodeProvinsi) {
    details.kodeProvinsi = "Kode provinsi wajib diisi";
  } else if (!KODE_PROVINSI_REGEX.test(kodeProvinsi)) {
    details.kodeProvinsi = "Format kode provinsi tidak valid";
  }

  const provinsi =
    typeof body?.provinsi === "string" ? body.provinsi.trim() : "";
  if (!provinsi) {
    details.provinsi = "Nama provinsi wajib diisi";
  } else if (provinsi.length > 100) {
    details.provinsi = "Nama provinsi maksimal 100 karakter";
  }

  const kodeKota =
    typeof body?.kodeKota === "string" ? body.kodeKota.trim() : "";
  if (!kodeKota) {
    details.kodeKota = "Kode kota/kabupaten wajib diisi";
  } else if (kodeKota.length > 20) {
    details.kodeKota = "Kode kota/kabupaten maksimal 20 karakter";
  }

  const kota = typeof body?.kota === "string" ? body.kota.trim() : "";
  if (!kota) {
    details.kota = "Nama kota/kabupaten wajib diisi";
  } else if (kota.length > 100) {
    details.kota = "Nama kota/kabupaten maksimal 100 karakter";
  }

  const alamatLengkap =
    typeof body?.alamatLengkap === "string" ? body.alamatLengkap.trim() : "";
  if (!alamatLengkap) {
    details.alamatLengkap = "Alamat lengkap wajib diisi";
  } else if (alamatLengkap.length < 10) {
    details.alamatLengkap = "Alamat lengkap minimal 10 karakter";
  } else if (alamatLengkap.length > 500) {
    details.alamatLengkap = "Alamat lengkap maksimal 500 karakter";
  }

  let catatanPembeli = null;
  if (body?.catatanPembeli !== undefined && body?.catatanPembeli !== null) {
    if (typeof body.catatanPembeli !== "string") {
      details.catatanPembeli = "Catatan pembeli harus berupa teks";
    } else {
      const trimmedNote = body.catatanPembeli.trim();
      if (trimmedNote.length > 300) {
        details.catatanPembeli = "Catatan pembeli maksimal 300 karakter";
      } else if (trimmedNote.length > 0) {
        catatanPembeli = trimmedNote;
      }
    }
  }

  const rawIds = body?.keranjangItemIds;
  let keranjangItemIds = [];
  if (!Array.isArray(rawIds) || rawIds.length === 0) {
    details.keranjangItemIds = "Pilih minimal 1 item keranjang untuk checkout";
  } else {
    keranjangItemIds = Array.from(
      new Set(
        rawIds
          .filter((id) => typeof id === "string")
          .map((id) => id.trim())
          .filter(Boolean),
      ),
    );

    if (keranjangItemIds.length === 0 || keranjangItemIds.length > 100) {
      details.keranjangItemIds =
        "Daftar item keranjang tidak valid (1–100 item)";
    }
  }

  return {
    isValid: Object.keys(details).length === 0,
    details,
    data: {
      namaPenerima,
      noHpPenerima,
      kodeProvinsi,
      provinsi,
      kodeKota,
      kota,
      alamatLengkap,
      catatanPembeli,
      keranjangItemIds,
    },
  };
}

export async function GET(request) {
  try {
    const { session, error } = await requireAuth(request);
    if (error) return error;

    const adminUser = isAdmin(session.user);

    // Lazy sync pesanan kedaluwarsa > 24 jam sebelum membaca daftar pesanan
    await syncExpiredPendingOrders({
      userId: adminUser ? null : session.user.id,
    });

    const searchParams = request.nextUrl.searchParams;
    const rawCari = searchParams.get("cari")?.trim() || "";
    const rawStatus = searchParams.get("status")?.trim().toUpperCase() || "";
    const rawPage = searchParams.get("page");
    const rawLimit = searchParams.get("limit");

    if (rawStatus && !VALID_STATUS_PESANAN.has(rawStatus)) {
      return NextResponse.json(
        {
          error: "Filter status pesanan tidak valid.",
          details: {
            status: `Status harus salah satu dari: ${Array.from(VALID_STATUS_PESANAN).join(", ")}`,
          },
        },
        { status: 400 },
      );
    }

    const parsedPage = rawPage ? Number.parseInt(rawPage, 10) : 1;
    const parsedLimit = rawLimit ? Number.parseInt(rawLimit, 10) : 10;

    // Sinkronisasi pesanan kedaluwarsa 24 jam sebelum membaca daftar
    try {
      await syncPendingOrders(admin ? {} : { userId: session.user.id });
    } catch (syncError) {
      console.error("Sinkronisasi pesanan kedaluwarsa gagal:", syncError);
    }

    const where = {};

    if (!adminUser) {
      where.userId = session.user.id;
    }

    if (rawStatus) {
      where.status = rawStatus;
    }

    if (rawCari) {
      where.OR = [
        { kodePesanan: { contains: rawCari, mode: "insensitive" } },
        { namaPenerima: { contains: rawCari, mode: "insensitive" } },
      ];
    }

    const [total, orders] = await Promise.all([
      prisma.pesanan.count({ where }),
      prisma.pesanan.findMany({
        where,
        select: adminUser ? pesananAdminSelect : pesananBaseSelect,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return NextResponse.json(
      {
        data: orders,
        meta: {
          total,
          page,
          limit,
          totalPages,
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

    const { serverKey } = getMidtransConfig();
    if (!serverKey) {
      console.error(
        "POST /api/pesanan error: MIDTRANS_SERVER_KEY belum diatur.",
      );
      return NextResponse.json(
        { error: "Layanan pembayaran sedang belum tersedia." },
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

    const validation = validatePostPayload(body);
    if (!validation.isValid) {
      return NextResponse.json(
        {
          error: "Data checkout belum lengkap atau tidak valid.",
          details: validation.details,
        },
        { status: 400 },
      );
    }

    const {
      namaPenerima,
      noHpPenerima,
      kodeProvinsi,
      provinsi,
      kodeKota,
      kota,
      alamatLengkap,
      catatanPembeli,
      keranjangItemIds,
    } = validation.data;

    // Lazy sync pesanan kedaluwarsa > 24 jam agar stok tertahan kembali tersedia sebelum checkout
    await syncExpiredPendingOrders();

    // Sinkronkan pesanan kedaluwarsa milik user terlebih dahulu agar stok yang menggantung kembali tersedia
    try {
      await syncPendingOrders({ userId: session.user.id });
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

    if (requestedItems.length === 0) {
      return NextResponse.json(
        { error: "Item keranjang tidak ditemukan." },
        { status: 404 },
      );
    }

    const hasForeignItem = requestedItems.some(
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

    if (requestedItems.length !== keranjangItemIds.length) {
      return NextResponse.json(
        {
          error: "Sebagian item keranjang tidak ditemukan atau sudah dihapus.",
        },
        { status: 404 },
      );
    }

    // Ambil tarif ongkir di server (fallback otomatis ke "DEFAULT")
    let tarifOngkir = await prisma.tarifOngkir.findUnique({
      where: { kodeProvinsi },
      select: {
        id: true,
        kodeProvinsi: true,
        namaProvinsi: true,
        tarifFlat: true,
      },
    });

    if (!tarifOngkir && kodeProvinsi !== "DEFAULT") {
      tarifOngkir = await prisma.tarifOngkir.findUnique({
        where: { kodeProvinsi: "DEFAULT" },
        select: {
          id: true,
          kodeProvinsi: true,
          namaProvinsi: true,
          tarifFlat: true,
        },
      });
    }

    if (!tarifOngkir) {
      return NextResponse.json(
        { error: "Tarif ongkir belum tersedia." },
        { status: 404 },
      );
    }

    // Transaksi atomik: validasi produk & stok, kurangi stok, buat Pesanan + DetailPesanan, hapus KeranjangItem
    let txResult = null;
    for (let attempt = 0; attempt < MAX_KODE_PESANAN_RETRY; attempt++) {
      const kodePesanan = generateKodePesanan();

      try {
        txResult = await prisma.$transaction(async (tx) => {
          const cartItems = await tx.keranjangItem.findMany({
            where: {
              id: { in: keranjangItemIds },
              userId: session.user.id,
            },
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

          if (cartItems.length !== keranjangItemIds.length) {
            throw new OrderFlowError(
              "Sebagian item keranjang sudah berubah atau dihapus. Silakan muat ulang halaman.",
              404,
            );
          }

          // Validasi produk aktif dan agregasi total jumlah per produkId (lintas varian)
          const qtyByProdukId = new Map();
          const produkMetaById = new Map();

          for (const item of cartItems) {
            if (!item.produk || !item.produk.isAktif) {
              throw new OrderFlowError(
                `Produk "${item.produk?.nama || "terpilih"}" sedang tidak tersedia.`,
                400,
              );
            }

            if (item.jumlah < 1) {
              throw new OrderFlowError(
                `Jumlah untuk produk "${item.produk.nama}" tidak valid.`,
                400,
              );
            }

            qtyByProdukId.set(
              item.produkId,
              (qtyByProdukId.get(item.produkId) || 0) + item.jumlah,
            );
            produkMetaById.set(item.produkId, item.produk);
          }

          // Kurangi stok secara atomik dengan syarat stok >= total jumlah
          for (const [produkId, totalQty] of qtyByProdukId.entries()) {
            const updatedProduk = await tx.produk.updateMany({
              where: {
                id: produkId,
                isAktif: true,
                stok: { gte: totalQty },
              },
              data: {
                stok: { decrement: totalQty },
              },
            });

            if (updatedProduk.count === 0) {
              const produkInfo = produkMetaById.get(produkId);
              throw new OrderFlowError(
                `Stok untuk produk "${produkInfo?.nama || "terpilih"}" tidak mencukupi (tersisa ${produkInfo?.stok ?? 0} pcs).`,
                400,
                {
                  stok: `Stok "${produkInfo?.nama || "produk"}" tidak mencukupi`,
                },
              );
            }
          }

          // Kalkulasi 100% di server
          let subtotal = 0;
          const detailCreateData = cartItems.map((item) => {
            const subtotalItem = item.produk.harga * item.jumlah;
            subtotal += subtotalItem;

            return {
              produkId: item.produk.id,
              namaProdukSnapshot: item.produk.nama,
              hargaSnapshot: item.produk.harga,
              gambarUrlSnapshot: item.produk.gambarUrl || null,
              isHandmadeSnapshot: item.produk.isHandmade,
              jumlah: item.jumlah,
              subtotalItem,
              pilihanWarna: item.pilihanWarna || null,
              catatanCustom: item.produk.bisaCustom
                ? item.catatanCustom || null
                : null,
            };
          });

          const ongkosKirim = tarifOngkir.tarifFlat;
          const totalBayar = subtotal + ongkosKirim;

          const createdOrder = await tx.pesanan.create({
            data: {
              kodePesanan,
              userId: session.user.id,
              tarifOngkirId: tarifOngkir.id,
              namaPenerima,
              noHpPenerima,
              kodeProvinsi,
              provinsi,
              kodeKota,
              kota,
              alamatLengkap,
              catatanPembeli,
              subtotal,
              ongkosKirim,
              totalBayar,
              status: "MENUNGGU_PEMBAYARAN",
              stokDikurangi: true,
              detailPesanan: {
                create: detailCreateData,
              },
            },
            select: pesananBaseSelect,
          });

          await tx.keranjangItem.deleteMany({
            where: {
              id: { in: keranjangItemIds },
              userId: session.user.id,
            },
          });

          return {
            createdOrder,
            deletedCartSnapshot: cartItems.map((item) => ({
              id: item.id,
              userId: item.userId,
              produkId: item.produkId,
              jumlah: item.jumlah,
              pilihanWarna: item.pilihanWarna,
              catatanCustom: item.catatanCustom,
            })),
          };
        });

        break;
      } catch (err) {
        if (err instanceof OrderFlowError) {
          throw err;
        }

        const isKodePesananCollision =
          err?.code === "P2002" && attempt < MAX_KODE_PESANAN_RETRY - 1;

        if (isKodePesananCollision) {
          continue;
        }

        throw err;
      }
    }

    if (!txResult?.createdOrder) {
      throw new Error("Gagal membuat pesanan setelah beberapa percobaan.");
    }

    const { createdOrder, deletedCartSnapshot } = txResult;

    // Panggil Midtrans Snap API DI LUAR $transaction
    let snapResult;
    try {
      snapResult = await createMidtransSnapTransaction(
        createdOrder,
        session.user,
      );
    } catch (midtransError) {
      console.error(
        `POST /api/pesanan Midtrans Snap gagal untuk ${createdOrder.kodePesanan}:`,
        midtransError,
      );

      try {
        await compensateFailedMidtransOrder(
          createdOrder.id,
          deletedCartSnapshot,
        );
      } catch (compensationError) {
        console.error(
          `[CRITICAL] Kompensasi gagal untuk pesanan ${createdOrder.id}:`,
          compensationError,
        );
      }

      return NextResponse.json(
        {
          error:
            "Gagal terhubung ke layanan pembayaran. Stok dan keranjangmu sudah dikembalikan, silakan coba lagi.",
        },
        { status: 500 },
      );
    }

    // Simpan snapToken & snapRedirectUrl ke database
    const finalizedOrder = await prisma.pesanan.update({
      where: { id: createdOrder.id },
      data: {
        snapToken: snapResult.token,
        snapRedirectUrl: snapResult.redirectUrl,
      },
      select: pesananBaseSelect,
    });

    return NextResponse.json(
      {
        data: finalizedOrder,
        message: "Pesanan berhasil dibuat",
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof OrderFlowError) {
      return NextResponse.json(
        error.details
          ? { error: error.message, details: error.details }
          : { error: error.message },
        { status: error.status },
      );
    }

    console.error("POST /api/pesanan error:", error);
    return NextResponse.json(
      { error: "Gagal membuat pesanan. Silakan coba beberapa saat lagi." },
      { status: 500 },
    );
  }
}

