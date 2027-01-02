// src/lib/midtrans.js

const MIDTRANS_TIMEOUT_MS = 15_000;

function truncateText(text, maxLength) {
  const str = String(text ?? "").trim();
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength - 1)}…`;
}

export function getMidtransConfig() {
  const serverKey = (process.env.MIDTRANS_SERVER_KEY || "").trim();
  const isProduction =
    (process.env.MIDTRANS_IS_PRODUCTION || "").trim().toLowerCase() === "true";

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

export function buildMidtransAuthHeader(serverKey) {
  return `Basic ${Buffer.from(`${serverKey}:`).toString("base64")}`;
}

/**
 * Mengambil status transaksi dari Midtrans Core API (/v2/{order_id}/status).
 * Return:
 * - { skipped: true } jika MIDTRANS_SERVER_KEY belum diatur
 * - { ok: true, found: false, data } jika transaksi tidak ditemukan (404)
 * - { ok: true, found: true, data } jika transaksi ditemukan
 * - { ok: false, status, message, data } jika gagal koneksi / 401 / 5xx
 */
export async function fetchMidtransStatus(kodePesanan) {
  const { serverKey, coreApiBaseUrl, isProduction } = getMidtransConfig();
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
      return { ok: true, found: false, data: payload };
    }

    if (!response.ok || !payload) {
      console.error("[midtrans] Get Status gagal:", {
        kodePesanan,
        isProduction,
        httpStatus: response.status,
        midtransStatusCode: payload?.status_code,
        midtransMessage: payload?.status_message,
      });
      return {
        ok: false,
        status: response.status,
        message: payload?.status_message || `HTTP ${response.status}`,
        data: payload,
      };
    }

    return { ok: true, found: true, data: payload };
  } catch (err) {
    console.error("[midtrans] Get Status network/timeout error:", {
      kodePesanan,
      isProduction,
      error: err?.name === "AbortError" ? "Timeout 15s" : err?.message || err,
    });
    return {
      ok: false,
      status: 502,
      message: err?.message || "Network error",
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Mengakhiri (expire) transaksi pending di Midtrans (/v2/{order_id}/expire).
 */
export async function expireMidtransOrder(kodePesanan) {
  const { serverKey, coreApiBaseUrl, isProduction } = getMidtransConfig();
  if (!serverKey) {
    return {
      ok: false,
      status: 500,
      message: "MIDTRANS_SERVER_KEY belum diatur.",
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), MIDTRANS_TIMEOUT_MS);

  try {
    const response = await fetch(
      `${coreApiBaseUrl}/${encodeURIComponent(kodePesanan)}/expire`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: buildMidtransAuthHeader(serverKey),
        },
        signal: controller.signal,
        cache: "no-store",
      },
    );

    const payload = await response.json().catch(() => null);

    if (
      response.ok ||
      response.status === 404 ||
      payload?.status_code === "404"
    ) {
      return { ok: true, data: payload };
    }

    console.error("[midtrans] Expire gagal:", {
      kodePesanan,
      isProduction,
      httpStatus: response.status,
      midtransStatusCode: payload?.status_code,
      midtransMessage: payload?.status_message,
    });

    return {
      ok: false,
      status: response.status,
      message:
        payload?.status_message || "Gagal mengakhiri transaksi di Midtrans.",
      data: payload,
    };
  } catch (err) {
    console.error("[midtrans] Expire network/timeout error:", {
      kodePesanan,
      isProduction,
      error: err?.name === "AbortError" ? "Timeout 15s" : err?.message || err,
    });
    return {
      ok: false,
      status: 502,
      message: "Gagal menghubungi Midtrans saat membatalkan transaksi.",
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Membuat transaksi Snap Midtrans (/snap/v1/transactions).
 * Wajib dipanggil DI LUAR prisma.$transaction.
 */
export async function createMidtransSnapTransaction(pesanan, user) {
  const { serverKey, snapUrl, isProduction } = getMidtransConfig();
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

  const rawAppUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.BETTER_AUTH_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
      : "") ||
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL.trim()}`
      : "") ||
    "http://localhost:3000";

  const appUrl = rawAppUrl.replace(/\/+$/, "");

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
      finish: `${appUrl}/pesanan?kode=${encodeURIComponent(pesanan.kodePesanan)}`,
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

      console.error("[midtrans] Snap API gagal:", {
        kodePesanan: pesanan.kodePesanan,
        isProduction,
        httpStatus: response.status,
        errorDetail,
      });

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
