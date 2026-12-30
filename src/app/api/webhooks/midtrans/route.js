import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function verifyMidtransSignature({
  orderId,
  statusCode,
  grossAmount,
  signatureKey,
  serverKey,
}) {
  const rawPayload = `${orderId}${statusCode}${grossAmount}${serverKey}`;
  const expectedHex = crypto
    .createHash("sha512")
    .update(rawPayload)
    .digest("hex")
    .toLowerCase();
  const receivedHex = String(signatureKey || "")
    .trim()
    .toLowerCase();

  if (expectedHex.length !== receivedHex.length) {
    return false;
  }

  return crypto.timingSafeEqual(
    Buffer.from(expectedHex, "utf8"),
    Buffer.from(receivedHex, "utf8"),
  );
}

/**
 * Kirim email konfirmasi pembayaran LUNAS via Resend (non-blocking).
 */
async function sendLunasConfirmationEmail(pesanan) {
  const apiKey = process.env.RESEND_API_KEY;
  const recipientEmail = pesanan?.user?.email;
  if (!apiKey || !recipientEmail) return;

  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "Ei's Simple Art <onboarding@resend.dev>";

  const formattedTotal = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(pesanan.totalBayar);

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
        subject: `Pembayaran Lunas: ${pesanan.kodePesanan} — Ei's Simple Art`,
        html: `
          <p>Halo ${pesanan.namaPenerima},</p>
          <p>Pembayaran untuk pesanan <strong>${pesanan.kodePesanan}</strong> sebesar <strong>${formattedTotal}</strong> telah kami terima (<strong>LUNAS</strong>).</p>
          <p>Pesanan Anda akan segera kami proses dan kemas. Kami akan mengabari kembali saat paket sudah dikirim.</p>
          <p>Terima kasih telah berbelanja di Ei's Simple Art.</p>
        `,
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      console.error("Resend email LUNAS gagal:", res.status, errBody);
    }
  } catch (err) {
    console.error("Resend fetch error (non-blocking):", err);
  }
}

export async function POST(request) {
  try {
    const serverKey = process.env.MIDTRANS_SERVER_KEY;
    if (!serverKey) {
      return NextResponse.json(
        { error: "Konfigurasi MIDTRANS_SERVER_KEY belum tersedia." },
        { status: 500 },
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Format payload webhook tidak valid." },
        { status: 400 },
      );
    }

    const {
      order_id: orderId,
      status_code: statusCode,
      gross_amount: grossAmount,
      signature_key: signatureKey,
      transaction_status: transactionStatus,
      fraud_status: fraudStatus,
      payment_type: paymentType,
      transaction_id: transactionId,
    } = body || {};

    if (
      !orderId ||
      !statusCode ||
      grossAmount === undefined ||
      grossAmount === null ||
      !signatureKey ||
      !transactionStatus
    ) {
      return NextResponse.json(
        { error: "Payload notifikasi Midtrans tidak lengkap." },
        { status: 400 },
      );
    }

    const isSignatureValid = verifyMidtransSignature({
      orderId: String(orderId),
      statusCode: String(statusCode),
      grossAmount: String(grossAmount),
      signatureKey: String(signatureKey),
      serverKey,
    });

    if (!isSignatureValid) {
      return NextResponse.json(
        { error: "Signature key Midtrans tidak valid." },
        { status: 403 },
      );
    }

    const pesanan = await prisma.pesanan.findUnique({
      where: { kodePesanan: String(orderId) },
      select: {
        id: true,
        kodePesanan: true,
        namaPenerima: true,
        totalBayar: true,
        status: true,
        stokDikurangi: true,
        metodePembayaran: true,
        midtransTransactionId: true,
        user: {
          select: {
            email: true,
          },
        },
        detailPesanan: {
          select: {
            produkId: true,
            jumlah: true,
          },
        },
      },
    });

    if (!pesanan) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 },
      );
    }

    const parsedGross = Math.round(Number(grossAmount));
    if (!Number.isFinite(parsedGross) || parsedGross !== pesanan.totalBayar) {
      return NextResponse.json(
        { error: "Nominal pembayaran tidak sesuai dengan total pesanan." },
        { status: 400 },
      );
    }

    const isPaid =
      transactionStatus === "settlement" ||
      (transactionStatus === "capture" && fraudStatus === "accept");

    const isExpired = transactionStatus === "expire";
    const isCanceledOrDenied =
      transactionStatus === "cancel" ||
      transactionStatus === "deny" ||
      (transactionStatus === "capture" && fraudStatus === "deny");

    // Status tidak boleh mundur: hanya MENUNGGU_PEMBAYARAN yang boleh berubah
    if (pesanan.status !== "MENUNGGU_PEMBAYARAN") {
      if (
        isPaid &&
        (pesanan.status === "DIBATALKAN" || pesanan.status === "KADALUARSA")
      ) {
        console.warn(
          "[MIDTRANS WEBHOOK] Pembayaran masuk setelah pesanan berstatus",
          pesanan.status,
          {
            kodePesanan: pesanan.kodePesanan,
            transactionId,
            grossAmount: parsedGross,
          },
        );
      }

      return NextResponse.json(
        {
          data: { kodePesanan: pesanan.kodePesanan, status: pesanan.status },
          message: "Notifikasi diterima (status tidak berubah)",
        },
        { status: 200 },
      );
    }

    if (isPaid) {
      const updatedCount = await prisma.$transaction(async (tx) => {
        const updated = await tx.pesanan.updateMany({
          where: { id: pesanan.id, status: "MENUNGGU_PEMBAYARAN" },
          data: {
            status: "LUNAS",
            paidAt: new Date(),
            metodePembayaran: paymentType || pesanan.metodePembayaran,
            midtransTransactionId:
              transactionId || pesanan.midtransTransactionId,
          },
        });
        return updated.count;
      });

      if (updatedCount > 0) {
        await sendLunasConfirmationEmail(pesanan);
      }

      return NextResponse.json(
        {
          data: { kodePesanan: pesanan.kodePesanan, status: "LUNAS" },
          message: "Status pesanan diperbarui menjadi LUNAS",
        },
        { status: 200 },
      );
    }

    if (isExpired || isCanceledOrDenied) {
      const targetStatus = isExpired ? "KADALUARSA" : "DIBATALKAN";

      await prisma.$transaction(async (tx) => {
        const updated = await tx.pesanan.updateMany({
          where: { id: pesanan.id, status: "MENUNGGU_PEMBAYARAN" },
          data: {
            status: targetStatus,
            stokDikurangi: false,
            metodePembayaran: paymentType || pesanan.metodePembayaran,
            midtransTransactionId:
              transactionId || pesanan.midtransTransactionId,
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

      return NextResponse.json(
        {
          data: { kodePesanan: pesanan.kodePesanan, status: targetStatus },
          message: `Status pesanan diperbarui menjadi ${targetStatus}`,
        },
        { status: 200 },
      );
    }

    // Untuk status "pending" / "challenge", catat metadata pembayaran tanpa mengubah status utama
    if (paymentType || transactionId) {
      await prisma.pesanan.updateMany({
        where: { id: pesanan.id, status: "MENUNGGU_PEMBAYARAN" },
        data: {
          metodePembayaran: paymentType || pesanan.metodePembayaran,
          midtransTransactionId: transactionId || pesanan.midtransTransactionId,
        },
      });
    }

    return NextResponse.json(
      {
        data: { kodePesanan: pesanan.kodePesanan, status: pesanan.status },
        message: "Notifikasi Midtrans diproses",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("POST /api/webhooks/midtrans error:", error);
    return NextResponse.json(
      { error: "Gagal memproses webhook Midtrans." },
      { status: 500 },
    );
  }
}
