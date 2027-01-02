// src/app/api/webhooks/midtrans/route.js
import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { kirimEmailStatusPesanan } from "@/lib/email";

const pesananWebhookSelect = {
  id: true,
  kodePesanan: true,
  namaPenerima: true,
  subtotal: true,
  ongkosKirim: true,
  totalBayar: true,
  status: true,
  stokDikurangi: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  detailPesanan: {
    select: {
      id: true,
      produkId: true,
      namaProdukSnapshot: true,
      hargaSnapshot: true,
      jumlah: true,
      pilihanWarna: true,
      catatanCustom: true,
    },
    orderBy: { createdAt: "asc" },
  },
};

function verifyMidtransSignature({
  orderId,
  statusCode,
  grossAmount,
  signatureKey,
  serverKey,
}) {
  const expectedHex = crypto
    .createHash("sha512")
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest("hex");

  const receivedHex = signatureKey.trim().toLowerCase();
  const expectedBuf = Buffer.from(expectedHex, "utf8");
  const receivedBuf = Buffer.from(receivedHex, "utf8");

  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

function resolveMidtransAction(transactionStatus, fraudStatus) {
  if (
    transactionStatus === "settlement" ||
    (transactionStatus === "capture" && fraudStatus === "accept")
  ) {
    return "LUNAS";
  }

  if (transactionStatus === "expire") {
    return "KADALUARSA";
  }

  if (
    transactionStatus === "cancel" ||
    transactionStatus === "deny" ||
    (transactionStatus === "capture" && fraudStatus === "deny")
  ) {
    return "DIBATALKAN";
  }

  return null;
}

function parsePaidAt(settlementTime) {
  if (typeof settlementTime !== "string" || !settlementTime.trim()) {
    return new Date();
  }

  const parsed = new Date(settlementTime);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export async function POST(request) {
  try {
    const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim() || "";
    if (!serverKey) {
      console.error(
        "POST /api/webhooks/midtrans error: MIDTRANS_SERVER_KEY belum diatur.",
      );
      return NextResponse.json(
        { error: "Konfigurasi webhook pembayaran belum tersedia." },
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

    const orderId = body?.order_id;
    const statusCode = body?.status_code;
    const grossAmount = body?.gross_amount;
    const signatureKey = body?.signature_key;
    const transactionStatus = body?.transaction_status;
    const fraudStatus =
      typeof body?.fraud_status === "string" ? body.fraud_status : "";
    const paymentType =
      typeof body?.payment_type === "string" && body.payment_type.trim()
        ? body.payment_type.trim()
        : null;
    const transactionId =
      typeof body?.transaction_id === "string" && body.transaction_id.trim()
        ? body.transaction_id.trim()
        : null;

    if (
      typeof orderId !== "string" ||
      !orderId.trim() ||
      typeof statusCode !== "string" ||
      !statusCode.trim() ||
      typeof grossAmount !== "string" ||
      !grossAmount.trim() ||
      typeof signatureKey !== "string" ||
      !signatureKey.trim() ||
      typeof transactionStatus !== "string" ||
      !transactionStatus.trim()
    ) {
      return NextResponse.json(
        {
          error: "Payload notifikasi Midtrans tidak lengkap.",
          details: {
            payload:
              "Field order_id, status_code, gross_amount, signature_key, dan transaction_status wajib berupa string non-kosong",
          },
        },
        { status: 400 },
      );
    }

    const isSignatureValid = verifyMidtransSignature({
      orderId,
      statusCode,
      grossAmount,
      signatureKey,
      serverKey,
    });

    if (!isSignatureValid) {
      return NextResponse.json(
        { error: "Signature Midtrans tidak valid." },
        { status: 403 },
      );
    }

    const pesanan = await prisma.pesanan.findUnique({
      where: { kodePesanan: orderId.trim() },
      select: pesananWebhookSelect,
    });

    if (!pesanan) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 },
      );
    }

    const targetStatus = resolveMidtransAction(transactionStatus, fraudStatus);

    // Guard idempotency: hanya pesanan MENUNGGU_PEMBAYARAN yang boleh berubah
    if (pesanan.status !== "MENUNGGU_PEMBAYARAN") {
      if (
        targetStatus === "LUNAS" &&
        (pesanan.status === "DIBATALKAN" || pesanan.status === "KADALUARSA")
      ) {
        console.warn(
          "[webhook/midtrans] Late payment diterima — perlu refund manual oleh admin:",
          {
            orderId: pesanan.kodePesanan,
            pesananId: pesanan.id,
            currentStatus: pesanan.status,
            transactionId,
            transactionStatus,
            grossAmount,
            paymentType,
          },
        );
      }

      return NextResponse.json(
        {
          data: {
            kodePesanan: pesanan.kodePesanan,
            status: pesanan.status,
            changed: false,
          },
          message: "Notifikasi diterima tanpa perubahan status",
        },
        { status: 200 },
      );
    }

    // Status pending / challenge / lainnya tidak mengubah status pesanan
    if (!targetStatus) {
      return NextResponse.json(
        {
          data: {
            kodePesanan: pesanan.kodePesanan,
            status: pesanan.status,
            changed: false,
          },
          message: "Notifikasi diterima, menunggu penyelesaian pembayaran",
        },
        { status: 200 },
      );
    }

    if (targetStatus === "LUNAS") {
      const paidAt = parsePaidAt(body?.settlement_time);

      const updated = await prisma.$transaction(async (tx) => {
        const result = await tx.pesanan.updateMany({
          where: {
            id: pesanan.id,
            status: "MENUNGGU_PEMBAYARAN",
          },
          data: {
            status: "LUNAS",
            paidAt,
            metodePembayaran: paymentType,
            midtransTransactionId: transactionId,
          },
        });

        return result.count > 0;
      });

      if (updated) {
        await kirimEmailStatusPesanan(
          {
            ...pesanan,
            status: "LUNAS",
          },
          "LUNAS",
        );
      }

      return NextResponse.json(
        {
          data: {
            kodePesanan: pesanan.kodePesanan,
            status: "LUNAS",
            changed: updated,
          },
          message: updated
            ? "Status pesanan diperbarui menjadi LUNAS"
            : "Notifikasi duplikat diterima tanpa perubahan",
        },
        { status: 200 },
      );
    }

    // targetStatus === "KADALUARSA" || targetStatus === "DIBATALKAN"
    const restocked = await prisma.$transaction(async (tx) => {
      const currentOrder = await tx.pesanan.findUnique({
        where: { id: pesanan.id },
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

      if (!currentOrder || currentOrder.status !== "MENUNGGU_PEMBAYARAN") {
        return { changed: false };
      }

      const updateResult = await tx.pesanan.updateMany({
        where: {
          id: currentOrder.id,
          status: "MENUNGGU_PEMBAYARAN",
          stokDikurangi: currentOrder.stokDikurangi,
        },
        data: {
          status: targetStatus,
          stokDikurangi: false,
          metodePembayaran: paymentType,
          midtransTransactionId: transactionId,
        },
      });

      if (updateResult.count === 0) {
        return { changed: false };
      }

      if (currentOrder.stokDikurangi) {
        for (const item of currentOrder.detailPesanan) {
          if (!item.produkId) continue;
          await tx.produk.updateMany({
            where: { id: item.produkId },
            data: { stok: { increment: item.jumlah } },
          });
        }
      }

      return { changed: true };
    });

    return NextResponse.json(
      {
        data: {
          kodePesanan: pesanan.kodePesanan,
          status: targetStatus,
          changed: restocked.changed,
        },
        message: restocked.changed
          ? `Status pesanan diperbarui menjadi ${targetStatus}`
          : "Notifikasi diterima tanpa perubahan status",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("POST /api/webhooks/midtrans error:", error);
    return NextResponse.json(
      { error: "Gagal memproses notifikasi pembayaran." },
      { status: 500 },
    );
  }
}
