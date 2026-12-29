import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin, requireAuth, verifyOwnership } from "@/lib/session";

const BATAS_BAYAR_MS = 24 * 60 * 60 * 1000;

const isMidtransProd = process.env.MIDTRANS_IS_PRODUCTION === "true";
const MIDTRANS_API_URL = isMidtransProd
  ? "https://api.midtrans.com/v2"
  : "https://api.sandbox.midtrans.com/v2";

const pesananDetailSelect = {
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
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
    },
  },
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

async function fetchMidtransStatus(kodePesanan) {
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

    if (res.status === 404) return { found: false };

    const data = await res.json().catch(() => null);
    if (data?.status_code === "404") return { found: false };
    if (!res.ok || !data) return { error: true };

    return { found: true, data };
  } catch {
    return { error: true };
  }
}

async function expireMidtransTransaction(kodePesanan) {
  const authHeader = getMidtransAuthHeader();
  if (!authHeader) {
    throw new AppApiError(
      "Konfigurasi pembayaran Midtrans belum tersedia.",
      500,
    );
  }

  // 1. Cek status terkini di Midtrans sebelum membatalkan
  const statusRes = await fetchMidtransStatus(kodePesanan);
  if (statusRes.error) {
    throw new AppApiError(
      "Gagal memeriksa status transaksi ke Midtrans. Silakan coba lagi.",
      502,
    );
  }

  if (statusRes.found) {
    const txStatus = statusRes.data?.transaction_status;
    const fraudStatus = statusRes.data?.fraud_status;
    const isAlreadyPaid =
      txStatus === "settlement" ||
      (txStatus === "capture" && fraudStatus === "accept");

    if (isAlreadyPaid) {
      throw new AppApiError(
        "Pesanan sudah dibayar di Midtrans sehingga tidak dapat dibatalkan.",
        400,
      );
    }

    // Jika masih pending, expire transaksinya di Midtrans
    if (txStatus === "pending") {
      const expireRes = await fetch(
        `${MIDTRANS_API_URL}/${encodeURIComponent(kodePesanan)}/expire`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: authHeader,
          },
          cache: "no-store",
        },
      );

      const expireData = await expireRes.json().catch(() => null);
      if (
        !expireRes.ok &&
        expireRes.status !== 404 &&
        expireData?.status_code !== "404"
      ) {
        // 412 biasanya berarti status transaksi tidak bisa di-expire (mis. baru settlement)
        throw new AppApiError(
          expireData?.status_message ||
            "Gagal mengakhiri transaksi di Midtrans.",
          400,
        );
      }
    }
  }
}

async function syncSingleExpiredOrderIfNeeded(pesanan) {
  if (pesanan.status !== "MENUNGGU_PEMBAYARAN") return pesanan;
  if (Date.now() - new Date(pesanan.createdAt).getTime() <= BATAS_BAYAR_MS) {
    return pesanan;
  }

  const statusRes = await fetchMidtransStatus(pesanan.kodePesanan);
  if (statusRes.skipped || statusRes.error) return pesanan;

  const txStatus = statusRes.data?.transaction_status;
  const fraudStatus = statusRes.data?.fraud_status;
  const isPaid =
    statusRes.found &&
    (txStatus === "settlement" ||
      (txStatus === "capture" && fraudStatus === "accept"));

  if (isPaid) {
    await prisma.$transaction(async (tx) => {
      await tx.pesanan.updateMany({
        where: { id: pesanan.id, status: "MENUNGGU_PEMBAYARAN" },
        data: {
          status: "LUNAS",
          paidAt: new Date(),
          metodePembayaran:
            statusRes.data?.payment_type || pesanan.metodePembayaran,
          midtransTransactionId:
            statusRes.data?.transaction_id || pesanan.midtransTransactionId,
        },
      });
    });

    return prisma.pesanan.findUnique({
      where: { id: pesanan.id },
      select: pesananDetailSelect,
    });
  }

  const isExpired =
    !statusRes.found || ["expire", "cancel", "deny"].includes(txStatus);

  if (isExpired) {
    await prisma.$transaction(async (tx) => {
      const updated = await tx.pesanan.updateMany({
        where: { id: pesanan.id, status: "MENUNGGU_PEMBAYARAN" },
        data: {
          status: "KADALUARSA",
          stokDikurangi: false,
        },
      });

      if (updated.count > 0 && pesanan.stokDikurangi) {
        for (const detail of pesanan.detailPesanan) {
          if (!detail.produkId) continue;
          await tx.produk.updateMany({
            where: { id: detail.produkId },
            data: { stok: { increment: detail.jumlah } },
          });
        }
      }
    });

    return prisma.pesanan.findUnique({
      where: { id: pesanan.id },
      select: pesananDetailSelect,
    });
  }

  return pesanan;
}

/**
 * Kirim email notifikasi status pesanan via Resend (non-blocking).
 */
async function sendOrderStatusEmail(pesanan, nextStatus) {
  const apiKey = process.env.RESEND_API_KEY;
  const recipientEmail = pesanan?.user?.email;
  if (!apiKey || !recipientEmail) return;

  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "Ei's Simple Art <onboarding@resend.dev>";

  let subject = "";
  let html = "";

  if (nextStatus === "DIKEMAS") {
    subject = `Pesanan ${pesanan.kodePesanan} Sedang Dikemas — Ei's Simple Art`;
    html = `
      <p>Halo ${pesanan.namaPenerima},</p>
      <p>Pesanan Anda dengan kode <strong>${pesanan.kodePesanan}</strong> saat ini sedang kami kemas/kerjakan.</p>
      <p>Kami akan mengirimkan informasi kurir dan nomor resi begitu paket dikirim.</p>
      <p>Terima kasih telah berbelanja di Ei's Simple Art.</p>
    `;
  } else if (nextStatus === "DIKIRIM") {
    subject = `Pesanan ${pesanan.kodePesanan} Telah Dikirim — Ei's Simple Art`;
    html = `
      <p>Halo ${pesanan.namaPenerima},</p>
      <p>Pesanan Anda dengan kode <strong>${pesanan.kodePesanan}</strong> telah dikirim!</p>
      <p><strong>Kurir:</strong> ${pesanan.kurir}<br />
      <strong>Nomor Resi:</strong> ${pesanan.nomorResi}</p>
      <p>Setelah paket diterima, mohon konfirmasi melalui tombol <em>Pesanan Diterima</em> di halaman Pesanan Anda.</p>
      <p>Terima kasih telah berbelanja di Ei's Simple Art.</p>
    `;
  } else {
    return;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [recipientEmail],
        subject,
        html,
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      console.error("Resend email gagal:", res.status, errBody);
    }
  } catch (err) {
    console.error("Resend fetch error (non-blocking):", err);
  }
}

export async function GET(request, context) {
  try {
    const { session, error } = await requireAuth(request);
    if (error) return error;

    const { id } = await context.params;
    const pesananId = typeof id === "string" ? id.trim() : "";
    if (!pesananId) {
      return NextResponse.json(
        { error: "ID pesanan tidak valid." },
        { status: 400 },
      );
    }

    let pesanan = await prisma.pesanan.findUnique({
      where: { id: pesananId },
      select: pesananDetailSelect,
    });

    if (!pesanan) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 },
      );
    }

    const forbidden = verifyOwnership(session.user, pesanan.userId, {
      allowAdmin: true,
      message: "Akses ditolak. Pesanan ini bukan milikmu.",
    });
    if (forbidden) return forbidden;

    try {
      pesanan = await syncSingleExpiredOrderIfNeeded(pesanan);
    } catch (syncError) {
      console.error("Sinkronisasi detail pesanan gagal:", syncError);
    }

    return NextResponse.json(
      {
        data: pesanan,
        message: "Detail pesanan berhasil dimuat",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("GET /api/pesanan/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memuat detail pesanan." },
      { status: 500 },
    );
  }
}

export async function PATCH(request, context) {
  try {
    const { session, error } = await requireAuth(request);
    if (error) return error;

    const { id } = await context.params;
    const pesananId = typeof id === "string" ? id.trim() : "";
    if (!pesananId) {
      return NextResponse.json(
        { error: "ID pesanan tidak valid." },
        { status: 400 },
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

    const { status: rawStatus, kurir, nomorResi } = body || {};
    const nextStatus =
      typeof rawStatus === "string" ? rawStatus.trim().toUpperCase() : "";

    if (!nextStatus) {
      return NextResponse.json(
        {
          error: "Status pesanan tujuan wajib diisi.",
          details: { status: "Status baru wajib diisi" },
        },
        { status: 400 },
      );
    }

    const pesanan = await prisma.pesanan.findUnique({
      where: { id: pesananId },
      select: pesananDetailSelect,
    });

    if (!pesanan) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 },
      );
    }

    const forbidden = verifyOwnership(session.user, pesanan.userId, {
      allowAdmin: true,
      message: "Akses ditolak. Pesanan ini bukan milikmu.",
    });
    if (forbidden) return forbidden;

    const admin = isAdmin(session.user);

    // Larang perubahan manual ke LUNAS atau KADALUARSA
    if (nextStatus === "LUNAS" || nextStatus === "KADALUARSA") {
      return NextResponse.json(
        {
          error:
            "Status LUNAS dan KADALUARSA hanya dapat diperbarui oleh sistem melalui Midtrans.",
        },
        { status: 400 },
      );
    }

    // Validasi hak akses & transisi status sesuai Tabel 4C
    if (!admin) {
      if (!(pesanan.status === "DIKIRIM" && nextStatus === "SELESAI")) {
        return NextResponse.json(
          {
            error:
              "Akses ditolak. Pembeli hanya dapat mengonfirmasi pesanan yang sedang dikirim menjadi SELESAI.",
          },
          { status: 403 },
        );
      }
    }

    // 1. MENUNGGU_PEMBAYARAN -> DIBATALKAN (khusus ADMIN)
    if (nextStatus === "DIBATALKAN") {
      if (pesanan.status !== "MENUNGGU_PEMBAYARAN") {
        return NextResponse.json(
          {
            error:
              "Hanya pesanan berstatus MENUNGGU_PEMBAYARAN yang dapat dibatalkan.",
          },
          { status: 400 },
        );
      }

      // Expire transaksi di Midtrans terlebih dahulu (di luar $transaction)
      await expireMidtransTransaction(pesanan.kodePesanan);

      const canceledPesanan = await prisma.$transaction(async (tx) => {
        const updated = await tx.pesanan.updateMany({
          where: { id: pesanan.id, status: "MENUNGGU_PEMBAYARAN" },
          data: {
            status: "DIBATALKAN",
            stokDikurangi: false,
          },
        });

        if (updated.count === 0) {
          throw new AppApiError(
            "Status pesanan sudah berubah. Silakan muat ulang data.",
            400,
          );
        }

        if (pesanan.stokDikurangi) {
          for (const detail of pesanan.detailPesanan) {
            if (!detail.produkId) continue;
            await tx.produk.updateMany({
              where: { id: detail.produkId },
              data: { stok: { increment: detail.jumlah } },
            });
          }
        }

        return tx.pesanan.findUnique({
          where: { id: pesanan.id },
          select: pesananDetailSelect,
        });
      });

      return NextResponse.json(
        {
          data: canceledPesanan,
          message: "Pesanan berhasil dibatalkan dan stok dikembalikan",
        },
        { status: 200 },
      );
    }

    // 2. LUNAS -> DIKEMAS (khusus ADMIN)
    if (nextStatus === "DIKEMAS") {
      if (pesanan.status !== "LUNAS") {
        return NextResponse.json(
          {
            error:
              "Hanya pesanan berstatus LUNAS yang dapat diubah menjadi DIKEMAS.",
          },
          { status: 400 },
        );
      }

      const packedPesanan = await prisma.pesanan.update({
        where: { id: pesanan.id },
        data: { status: "DIKEMAS" },
        select: pesananDetailSelect,
      });

      await sendOrderStatusEmail(packedPesanan, "DIKEMAS");

      return NextResponse.json(
        {
          data: packedPesanan,
          message: "Status pesanan diperbarui menjadi DIKEMAS",
        },
        { status: 200 },
      );
    }

    // 3. DIKEMAS -> DIKIRIM (khusus ADMIN, wajib kurir & nomorResi)
    if (nextStatus === "DIKIRIM") {
      if (pesanan.status !== "DIKEMAS") {
        return NextResponse.json(
          {
            error:
              "Hanya pesanan berstatus DIKEMAS yang dapat diubah menjadi DIKIRIM.",
          },
          { status: 400 },
        );
      }

      const cleanKurir = typeof kurir === "string" ? kurir.trim() : "";
      const cleanResi = typeof nomorResi === "string" ? nomorResi.trim() : "";
      const details = {};

      if (!cleanKurir || cleanKurir.length > 50) {
        details.kurir = "Nama kurir wajib diisi (maksimal 50 karakter)";
      }
      if (!cleanResi || cleanResi.length > 100) {
        details.nomorResi = "Nomor resi wajib diisi (maksimal 100 karakter)";
      }

      if (Object.keys(details).length > 0) {
        return NextResponse.json(
          {
            error: "Kurir dan nomor resi wajib diisi saat mengirim pesanan.",
            details,
          },
          { status: 400 },
        );
      }

      const shippedPesanan = await prisma.pesanan.update({
        where: { id: pesanan.id },
        data: {
          status: "DIKIRIM",
          kurir: cleanKurir,
          nomorResi: cleanResi,
          shippedAt: new Date(),
        },
        select: pesananDetailSelect,
      });

      await sendOrderStatusEmail(shippedPesanan, "DIKIRIM");

      return NextResponse.json(
        {
          data: shippedPesanan,
          message: "Status pesanan diperbarui menjadi DIKIRIM",
        },
        { status: 200 },
      );
    }

    // 4. DIKIRIM -> SELESAI (Pembeli pemilik atau ADMIN)
    if (nextStatus === "SELESAI") {
      if (pesanan.status !== "DIKIRIM") {
        return NextResponse.json(
          {
            error: "Hanya pesanan berstatus DIKIRIM yang dapat diselesaikan.",
          },
          { status: 400 },
        );
      }

      const completedPesanan = await prisma.pesanan.update({
        where: { id: pesanan.id },
        data: {
          status: "SELESAI",
          completedAt: new Date(),
        },
        select: pesananDetailSelect,
      });

      return NextResponse.json(
        {
          data: completedPesanan,
          message: "Pesanan berhasil ditandai selesai",
        },
        { status: 200 },
      );
    }

    return NextResponse.json(
      {
        error: `Transisi status dari ${pesanan.status} ke ${nextStatus} tidak diizinkan.`,
      },
      { status: 400 },
    );
  } catch (error) {
    if (error instanceof AppApiError) {
      return NextResponse.json(
        { error: error.message, details: error.details },
        { status: error.status },
      );
    }

    console.error("PATCH /api/pesanan/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status pesanan." },
      { status: 500 },
    );
  }
}
