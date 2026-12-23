const ANGKA_FORMATTER = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 0,
});

const TANGGAL_PENDEK_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const TANGGAL_PANJANG_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const TANGGAL_WAKTU_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Asia/Jakarta",
});

function parseTanggal(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Memformat nominal Rupiah bulat tanpa desimal dan tanpa spasi setelah "Rp".
 * Contoh: formatRupiah(196000) -> "Rp196.000"
 */
export function formatRupiah(nominal, fallback = "Rp0") {
  if (nominal === null || nominal === undefined || nominal === "") {
    return fallback;
  }

  const angka = Number(nominal);
  if (!Number.isFinite(angka)) {
    return fallback;
  }

  const bulat = Math.round(angka);
  const nilaiAbsolut = ANGKA_FORMATTER.format(Math.abs(bulat));
  return bulat < 0 ? `-Rp${nilaiAbsolut}` : `Rp${nilaiAbsolut}`;
}

/**
 * Memformat angka bulat dengan pemisah ribuan Indonesia.
 * Contoh: formatAngka(1250) -> "1.250"
 */
export function formatAngka(nilai, fallback = "0") {
  if (nilai === null || nilai === undefined || nilai === "") {
    return fallback;
  }

  const angka = Number(nilai);
  if (!Number.isFinite(angka)) {
    return fallback;
  }

  return ANGKA_FORMATTER.format(Math.round(angka));
}

/**
 * Memformat tanggal pendek Bahasa Indonesia (zona waktu WIB).
 * Contoh: formatTanggal("2026-12-23T06:57:00Z") -> "23 Des 2026"
 */
export function formatTanggal(tanggal, fallback = "-") {
  const date = parseTanggal(tanggal);
  if (!date) return fallback;
  return TANGGAL_PENDEK_FORMATTER.format(date);
}

/**
 * Memformat tanggal panjang Bahasa Indonesia (zona waktu WIB).
 * Contoh: formatTanggalPanjang("2026-12-23T06:57:00Z") -> "23 Desember 2026"
 */
export function formatTanggalPanjang(tanggal, fallback = "-") {
  const date = parseTanggal(tanggal);
  if (!date) return fallback;
  return TANGGAL_PANJANG_FORMATTER.format(date);
}

/**
 * Memformat tanggal dan jam 24-jam WIB (untuk detail pesanan & admin).
 * Contoh: formatTanggalWaktu("2026-12-23T06:57:00Z") -> "23 Des 2026, 13.57 WIB"
 */
export function formatTanggalWaktu(tanggal, fallback = "-") {
  const date = parseTanggal(tanggal);
  if (!date) return fallback;
  return `${TANGGAL_WAKTU_FORMATTER.format(date)} WIB`;
}
