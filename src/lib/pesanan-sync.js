import { prisma } from "@/lib/prisma";
import { kirimEmailStatusPesanan } from "@/lib/email";

const BATAS_BAYAR_MS = 24 * 60 * 60 * 1000;

const isMidtransProd = process.env.MIDTRANS_IS_PRODUCTION === "true";
const MIDTRANS_API_URL = isMidtransProd
  ? "https://api.midtrans.com/v2"
  : "https://api.sandbox.midtrans.com/v2";

function getMidtransAuthHeader() {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) return null;
  return `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`;
}

async function fetchMidtransStatus(kodePesanan, authHeader) {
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

/**
 * Menyinkronkan pesanan berstatus MENUNGGU_PEMBAYARAN yang sudah melewati 24 jam
 * terhadap status aktual di Midtrans (LUNAS atau KADALUARSA + kembalikan stok).
 */
export async function syncPendingOrders({ userId, limit = 20 } = {}) {
  const authHeader = getMidtransAuthHeader();
  if (!authHeader) return;

  const batasWaktu = new Date(Date.now() - BATAS_BAYAR_MS);
  const kandidat = await prisma.pesanan.findMany({
    where: {
      status: "MENUNGGU_PEMBAYARAN",
      createdAt: { lt: batasWaktu },
      ...(userId ? { userId } : {}),
    },
    orderBy: { createdAt: "asc" },
    take: limit,
    select: {
      id: true,
      kodePesanan: true,
      namaPenerima: true,
      subtotal: true,
      ongkosKirim: true,
      totalBayar: true,
      stokDikurangi: true,
      metodePembayaran: true,
      midtransTransactionId: true,
      user: {
        select: { email: true },
      },
      detailPesanan: {
        select: {
          produkId: true,
          namaProdukSnapshot: true,
          hargaSnapshot: true,
          jumlah: true,
          pilihanWarna: true,
          catatanCustom: true,
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (kandidat.length === 0) return;

  for (const pesanan of kandidat) {
    const statusRes = await fetchMidtransStatus(
      pesanan.kodePesanan,
      authHeader,
    );
    if (statusRes.error) continue;

    const txStatus = statusRes.data?.transaction_status;
    const fraudStatus = statusRes.data?.fraud_status;
    const isPaid =
      statusRes.found &&
      (txStatus === "settlement" ||
        (txStatus === "capture" && fraudStatus === "accept"));

    if (isPaid) {
      const updatedCount = await prisma.$transaction(async (tx) => {
        const updated = await tx.pesanan.updateMany({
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
        return updated.count;
      });

      if (updatedCount > 0) {
        try {
          await kirimEmailStatusPesanan(pesanan, "LUNAS");
        } catch (emailErr) {
          console.error(
            "Gagal mengirim email LUNAS saat sinkronisasi pesanan (non-blocking):",
            emailErr,
          );
        }
      }
      continue;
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
    }
  }
}
