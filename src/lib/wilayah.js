// src/lib/wilayah.js

export const WILAYAH_PROVINCES_URL =
  "https://www.emsifa.com/api-wilayah-indonesia/v2/provinces.json";

export const WILAYAH_ERROR_MESSAGE =
  "Daftar wilayah sedang sulit dimuat. Silakan coba beberapa saat lagi.";

const WILAYAH_REVALIDATE_SECONDS = 86400; // 24 jam
const WILAYAH_FETCH_TIMEOUT_MS = 8000;
const WILAYAH_CACHE_TAG = "wilayah-provinsi";
const KODE_PROVINSI_REGEX = /^\d{2}$/;

function normalizeProvinsiList(rawPayload) {
  if (
    !rawPayload ||
    typeof rawPayload !== "object" ||
    !Array.isArray(rawPayload.data) ||
    rawPayload.data.length === 0
  ) {
    return [];
  }

  const provinsiMap = new Map();

  for (const item of rawPayload.data) {
    if (!item || typeof item !== "object") continue;
    if (typeof item.id !== "string" || typeof item.name !== "string") continue;

    const kodeProvinsi = item.id.trim();
    const namaProvinsi = item.name.trim().replace(/\s+/g, " ").toUpperCase();

    if (!KODE_PROVINSI_REGEX.test(kodeProvinsi) || !namaProvinsi) {
      continue;
    }

    if (!provinsiMap.has(kodeProvinsi)) {
      provinsiMap.set(kodeProvinsi, { kodeProvinsi, namaProvinsi });
    }
  }

  return Array.from(provinsiMap.values()).sort((a, b) =>
    a.namaProvinsi.localeCompare(b.namaProvinsi, "id"),
  );
}

/**
 * Mengambil daftar 38 provinsi Indonesia (emsifa v2) khusus di sisi server.
 * Membuang field ekstra (koordinat/populasi/dll.) dan mengembalikan array ringkas
 * `{ kodeProvinsi, namaProvinsi }` terurut alfabetis yang selaras dengan
 * tabel TarifOngkir, Pesanan, dan GET /api/ongkir.
 *
 * Catatan integrasi /checkout/error.js:
 * Fungsi ini sengaja melempar Error saat gagal agar ditangkap error boundary.
 * Di mode production Next.js, pesan Error dari Server Component disanitasi,
 * sehingga /checkout/error.js sebaiknya tetap menampilkan teks ramah
 * WILAYAH_ERROR_MESSAGE secara eksplisit.
 */
export async function getProvinsi() {
  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    WILAYAH_FETCH_TIMEOUT_MS,
  );

  try {
    const response = await fetch(WILAYAH_PROVINCES_URL, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      signal: controller.signal,
      next: {
        revalidate: WILAYAH_REVALIDATE_SECONDS,
        tags: [WILAYAH_CACHE_TAG],
      },
    });

    if (!response.ok) {
      console.error(
        `getProvinsi error: HTTP ${response.status} ${response.statusText}`,
      );
      throw new Error(WILAYAH_ERROR_MESSAGE);
    }

    let rawPayload;
    try {
      rawPayload = await response.json();
    } catch (parseError) {
      console.error("getProvinsi error: respons bukan JSON valid.", parseError);
      throw new Error(WILAYAH_ERROR_MESSAGE);
    }

    const daftarProvinsi = normalizeProvinsiList(rawPayload);
    if (daftarProvinsi.length === 0) {
      console.error(
        "getProvinsi error: data provinsi kosong atau tidak valid.",
      );
      throw new Error(WILAYAH_ERROR_MESSAGE);
    }

    return daftarProvinsi;
  } catch (error) {
    if (error instanceof Error && error.message === WILAYAH_ERROR_MESSAGE) {
      throw error;
    }

    if (error?.name === "AbortError") {
      console.error(
        `getProvinsi error: permintaan melewati batas waktu ${WILAYAH_FETCH_TIMEOUT_MS}ms.`,
      );
    } else {
      console.error("getProvinsi error:", error);
    }

    throw new Error(WILAYAH_ERROR_MESSAGE);
  } finally {
    clearTimeout(timeoutId);
  }
}
