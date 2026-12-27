export const AUTH_MODES = {
  MASUK: "masuk",
  DAFTAR: "daftar",
};

export const MIN_PASSWORD_LENGTH = 8;

const ROLE_ADMIN = "ADMIN";
const LOGIN_PATH = "/masuk";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SERVER_UNAVAILABLE_MESSAGE =
  "Layanan akun sedang mengalami gangguan. Silakan coba beberapa saat lagi.";
const NETWORK_ERROR_MESSAGE =
  "Koneksi sedang terganggu atau waktu habis. Periksa internetmu lalu coba lagi.";
const INVALID_CREDENTIALS_MESSAGE =
  "Email atau kata sandi tidak sesuai. Silakan periksa kembali.";
const GENERIC_ERROR_MESSAGE =
  "Terjadi kendala saat memproses permintaan. Silakan coba beberapa saat lagi.";

const ERROR_CODE_MESSAGES = {
  // Kredensial & akun
  INVALID_EMAIL_OR_PASSWORD: INVALID_CREDENTIALS_MESSAGE,
  INVALID_CREDENTIALS: INVALID_CREDENTIALS_MESSAGE,
  INVALID_PASSWORD: "Kata sandi tidak sesuai. Silakan periksa kembali.",
  INVALID_USER: INVALID_CREDENTIALS_MESSAGE,
  USER_NOT_FOUND:
    "Akun dengan email ini belum terdaftar. Silakan buat akun baru.",
  CREDENTIAL_ACCOUNT_NOT_FOUND:
    "Akun ini terdaftar tanpa kata sandi. Silakan masuk menggunakan Google.",
  USER_ALREADY_EXISTS:
    "Email ini sudah terdaftar. Silakan masuk menggunakan akunmu.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "Email ini sudah terdaftar. Silakan masuk atau gunakan email lain.",
  EMAIL_ALREADY_EXISTS:
    "Email ini sudah terdaftar. Silakan masuk menggunakan akunmu.",
  SOCIAL_ACCOUNT_ALREADY_LINKED:
    "Akun Google ini sudah terhubung dengan akun lain.",
  EMAIL_NOT_VERIFIED:
    "Email akunmu belum terverifikasi. Silakan cek kotak masuk emailmu.",

  // Validasi input
  PASSWORD_TOO_SHORT: "Kata sandi minimal 8 karakter agar akunmu tetap aman.",
  PASSWORD_TOO_LONG:
    "Kata sandi terlalu panjang. Gunakan maksimal 128 karakter.",
  INVALID_EMAIL: "Format email belum benar. Contoh: nama@email.com.",
  MISSING_FIELD: "Masih ada kolom wajib yang belum diisi.",
  VALIDATION_ERROR:
    "Data yang dimasukkan belum sesuai. Silakan periksa kembali.",

  // Rate limit, sesi & keamanan request
  TOO_MANY_REQUESTS:
    "Terlalu banyak percobaan dalam waktu singkat. Tunggu sebentar lalu coba lagi.",
  RATE_LIMIT_EXCEEDED:
    "Terlalu banyak percobaan dalam waktu singkat. Tunggu sebentar lalu coba lagi.",
  SESSION_EXPIRED: "Sesi kamu telah berakhir. Silakan masuk kembali.",
  INVALID_TOKEN: "Tautan atau sesi tidak valid. Silakan ulangi proses masuk.",
  TOKEN_EXPIRED: "Sesi masuk sudah kedaluwarsa. Silakan ulangi dari awal.",
  INVALID_ORIGIN:
    "Permintaan tidak diizinkan. Muat ulang halaman lalu coba kembali.",
  MISSING_OR_NULL_ORIGIN:
    "Permintaan tidak dapat diverifikasi. Muat ulang halaman lalu coba kembali.",
  INVALID_CALLBACK_URL:
    "Halaman tujuan setelah masuk tidak valid. Silakan ulangi dari halaman masuk.",
  CROSS_SITE_NAVIGATION_LOGIN_BLOCKED:
    "Permintaan masuk diblokir demi keamanan. Muat ulang halaman lalu coba lagi.",

  // Google OAuth
  ACCESS_DENIED:
    "Masuk dengan Google dibatalkan. Silakan coba lagi atau gunakan email.",
  NO_CODE:
    "Masuk dengan Google dibatalkan. Silakan coba lagi atau gunakan email.",
  OAUTH_ERROR:
    "Masuk dengan Google belum berhasil. Silakan coba lagi atau gunakan email.",
  PROVIDER_NOT_FOUND:
    "Layanan masuk dengan Google sedang tidak tersedia. Silakan gunakan email.",
  STATE_MISMATCH: "Sesi masuk dengan Google kedaluwarsa. Silakan coba lagi.",
  STATE_NOT_FOUND:
    "Sesi masuk dengan Google tidak ditemukan. Silakan coba lagi.",
  STATE_INVALID:
    "Sesi masuk dengan Google tidak valid. Silakan ulangi dari awal.",
  UNABLE_TO_GET_USER_INFO:
    "Gagal mengambil data akun Google. Silakan coba lagi atau gunakan email.",
  FAILED_TO_GET_USER_INFO:
    "Gagal mengambil data akun Google. Silakan coba lagi atau gunakan email.",
  UNABLE_TO_CREATE_USER:
    "Gagal membuat akun lewat Google. Silakan coba lagi atau gunakan email.",
  ACCOUNT_NOT_FOUND:
    "Akun Google tidak ditemukan. Silakan coba lagi atau daftar dengan email.",
  PLEASE_RESTART_THE_PROCESS: "Proses masuk terputus. Silakan coba kembali.",

  // Gangguan server / database
  INTERNAL_SERVER_ERROR: SERVER_UNAVAILABLE_MESSAGE,
  SERVER_ERROR: SERVER_UNAVAILABLE_MESSAGE,
  FAILED_TO_GET_SESSION: SERVER_UNAVAILABLE_MESSAGE,
  FAILED_TO_CREATE_SESSION: SERVER_UNAVAILABLE_MESSAGE,
  FAILED_TO_CREATE_USER: SERVER_UNAVAILABLE_MESSAGE,
  FAILED_TO_CREATE_VERIFICATION: SERVER_UNAVAILABLE_MESSAGE,
};

function normalizeErrorCode(value) {
  if (typeof value !== "string") return "";
  return value
    .trim()
    .replace(/[\s-]+/g, "_")
    .toUpperCase();
}

function isNetworkOrTimeoutError(errorOrCode, rawMessage) {
  const errorName =
    typeof errorOrCode === "object" && errorOrCode !== null
      ? String(errorOrCode.name || "").toLowerCase()
      : "";

  return (
    errorName === "aborterror" ||
    rawMessage.includes("failed to fetch") ||
    rawMessage.includes("networkerror") ||
    rawMessage.includes("network request failed") ||
    rawMessage.includes("network") ||
    rawMessage.includes("load failed") ||
    rawMessage.includes("timeout") ||
    rawMessage.includes("timed out") ||
    rawMessage.includes("etimedout") ||
    rawMessage.includes("econnreset")
  );
}

export function sanitizeReturnTo(returnTo) {
  if (typeof returnTo !== "string") return null;

  const trimmed = returnTo.trim();
  if (
    !trimmed ||
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(trimmed)
  ) {
    return null;
  }

  try {
    const parsed = new URL(trimmed, "http://localhost");
    if (parsed.origin !== "http://localhost") return null;

    if (
      parsed.pathname === LOGIN_PATH ||
      parsed.pathname.startsWith(`${LOGIN_PATH}/`)
    ) {
      return null;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return null;
  }
}

export function resolvePostAuthUrl(returnTo, role) {
  const safeReturnTo = sanitizeReturnTo(returnTo);
  if (safeReturnTo) return safeReturnTo;
  return role === ROLE_ADMIN ? "/dashboard" : "/";
}

export function getReturnToNotice(returnTo) {
  if (!returnTo) {
    return "Masuk untuk melanjutkan belanja dan menyimpan keranjangmu.";
  }
  if (returnTo.startsWith("/keranjang") || returnTo.startsWith("/checkout")) {
    return "Masuk dulu untuk melanjutkan keranjang dan pembayaranmu.";
  }
  if (returnTo.startsWith("/pesanan")) {
    return "Masuk untuk melihat status dan riwayat pesananmu.";
  }
  if (returnTo.startsWith("/profil")) {
    return "Masuk untuk mengelola informasi profil akunmu.";
  }
  if (returnTo.startsWith("/dashboard")) {
    return "Masuk menggunakan akun admin untuk membuka dashboard toko.";
  }
  if (returnTo.startsWith("/produk/")) {
    return "Masuk untuk menambahkan produk ke keranjang dan melanjutkan belanja.";
  }
  return "Masuk untuk melanjutkan belanja dan menyimpan keranjangmu.";
}

export function isPasswordLengthValid(password) {
  return typeof password === "string" && password.length >= MIN_PASSWORD_LENGTH;
}

export function validateAuthForm({
  mode,
  name = "",
  email = "",
  password = "",
}) {
  const errors = {};
  const trimmedName = name.trim();
  const trimmedEmail = email.trim();

  if (mode === AUTH_MODES.DAFTAR) {
    if (!trimmedName) {
      errors.name = "Nama lengkap belum diisi.";
    } else if (trimmedName.length < 2) {
      errors.name = "Nama lengkap minimal 2 karakter.";
    } else if (trimmedName.length > 100) {
      errors.name = "Nama lengkap terlalu panjang.";
    }
  }

  if (!trimmedEmail) {
    errors.email = "Email belum diisi.";
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = "Format email belum benar. Contoh: nama@email.com.";
  }

  if (!password) {
    errors.password = "Kata sandi belum diisi.";
  } else if (mode === AUTH_MODES.DAFTAR && !isPasswordLengthValid(password)) {
    errors.password = "Kata sandi minimal 8 karakter agar akunmu tetap aman.";
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}

export function mapAuthError(errorOrCode, context = "general") {
  if (!errorOrCode) return null;

  const isObject = typeof errorOrCode === "object" && errorOrCode !== null;
  const rawCode =
    typeof errorOrCode === "string" ? errorOrCode : errorOrCode.code || "";
  const normalizedCode = normalizeErrorCode(rawCode);

  // 1. Prioritas utama: kode error spesifik Better Auth / query OAuth
  if (normalizedCode && ERROR_CODE_MESSAGES[normalizedCode]) {
    return ERROR_CODE_MESSAGES[normalizedCode];
  }

  // 2. Prioritas kedua: status HTTP (terutama 5xx & 429 yang sering tanpa `code`)
  const status = isObject ? Number(errorOrCode.status) : NaN;
  if (Number.isFinite(status) && status > 0) {
    if (status >= 500) {
      return SERVER_UNAVAILABLE_MESSAGE;
    }
    if (status === 429) {
      return ERROR_CODE_MESSAGES.TOO_MANY_REQUESTS;
    }
    if (status === 403) {
      return ERROR_CODE_MESSAGES.INVALID_ORIGIN;
    }
    if (status === 401) {
      if (context === AUTH_MODES.MASUK) {
        return INVALID_CREDENTIALS_MESSAGE;
      }
      if (context === "google") {
        return ERROR_CODE_MESSAGES.OAUTH_ERROR;
      }
      return "Sesi atau izin akses tidak valid. Muat ulang halaman lalu coba lagi.";
    }
    if (status === 400 || status === 422) {
      if (context === AUTH_MODES.DAFTAR) {
        return "Data pendaftaran belum sesuai. Periksa nama, email, dan kata sandimu.";
      }
      if (context === "google") {
        return "Masuk dengan Google belum dapat diproses. Silakan coba lagi.";
      }
      return "Periksa kembali format email dan kata sandimu.";
    }
  }

  // 3. Prioritas ketiga: pencocokan teks pesan (kredensial, validasi, server, jaringan)
  const rawMessage = (
    typeof errorOrCode === "string"
      ? errorOrCode
      : String(errorOrCode.message || errorOrCode.statusText || "")
  ).toLowerCase();

  if (
    rawMessage.includes("invalid email or password") ||
    rawMessage.includes("invalid credentials")
  ) {
    return INVALID_CREDENTIALS_MESSAGE;
  }
  if (
    rawMessage.includes("already exists") ||
    rawMessage.includes("duplicate")
  ) {
    return ERROR_CODE_MESSAGES.USER_ALREADY_EXISTS;
  }
  if (rawMessage.includes("too short") || rawMessage.includes("8 character")) {
    return ERROR_CODE_MESSAGES.PASSWORD_TOO_SHORT;
  }
  if (rawMessage.includes("invalid email")) {
    return ERROR_CODE_MESSAGES.INVALID_EMAIL;
  }
  if (
    rawMessage.includes("internal server error") ||
    rawMessage.includes("failed to get session") ||
    rawMessage.includes("server has closed") ||
    rawMessage.includes("connectionclosed")
  ) {
    return SERVER_UNAVAILABLE_MESSAGE;
  }
  if (isNetworkOrTimeoutError(errorOrCode, rawMessage)) {
    return NETWORK_ERROR_MESSAGE;
  }

  // 4. Fallback akhir yang netral (tidak pernah menyalahkan email/sandi tanpa bukti)
  if (context === "google") {
    return ERROR_CODE_MESSAGES.OAUTH_ERROR;
  }
  return GENERIC_ERROR_MESSAGE;
}
