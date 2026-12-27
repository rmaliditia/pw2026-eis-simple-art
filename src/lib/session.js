import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const ROLE_ADMIN = "ADMIN";
const LOGIN_PATH = "/masuk";
const DEFAULT_ADMIN_RETURN_TO = "/dashboard";
const DEFAULT_FORBIDDEN_REDIRECT = "/";

function sanitizeReturnTo(returnTo) {
  if (typeof returnTo !== "string") return null;

  const trimmed = returnTo.trim();

  // Hanya izinkan path relatif internal (tolak URL eksternal, "//...", "\", dan karakter kontrol)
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
    if (parsed.origin !== "http://localhost") {
      return null;
    }

    // Cegah redirect loop kembali ke halaman /masuk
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

function buildLoginRedirectUrl(returnTo) {
  const safeReturnTo = sanitizeReturnTo(returnTo);
  if (!safeReturnTo) return LOGIN_PATH;
  return `${LOGIN_PATH}?returnTo=${encodeURIComponent(safeReturnTo)}`;
}

async function fetchSession(requestHeaders) {
  const result = await auth.api.getSession({ headers: requestHeaders });

  if (!result?.session || !result?.user) {
    return null;
  }

  // Lapis pengaman tambahan apabila expiresAt sudah lewat
  if (result.session.expiresAt) {
    const expiresAtMs = new Date(result.session.expiresAt).getTime();
    if (!Number.isNaN(expiresAtMs) && expiresAtMs <= Date.now()) {
      return null;
    }
  }

  return result;
}

// Memoisasi per request di Server Component agar layout & page tidak query sesi dua kali
const getCachedSession = cache(async () => {
  return fetchSession(await headers());
});

/**
 * Mengecek apakah user memiliki role "ADMIN".
 * Contoh: const bolehLihatSemua = isAdmin(session?.user);
 */
export function isAdmin(user) {
  return user?.role === ROLE_ADMIN;
}

/**
 * Mengambil sesi aktif di Server Component / Server Action / Route Handler.
 * - Tanpa argumen (Server Component): otomatis pakai headers() dan di-cache per request.
 * - Dengan request.headers (Route Handler): langsung ambil dari header request.
 */
export async function getServerSession(requestHeaders) {
  if (requestHeaders) {
    return fetchSession(requestHeaders);
  }
  return getCachedSession();
}

/**
 * Guard untuk Route Handler yang wajib login (USER atau ADMIN).
 * Mengembalikan { session, error }. Jika error ada, langsung return error tersebut.
 *
 * Contoh:
 *   const { session, error } = await requireAuth(request);
 *   if (error) return error;
 *   // Gunakan session.user.id
 */
export async function requireAuth(request) {
  const session = await getServerSession(request?.headers);

  if (!session?.user) {
    return {
      session: null,
      error: NextResponse.json(
        { error: "Silakan login terlebih dahulu." },
        { status: 401 },
      ),
    };
  }

  return { session, error: null };
}

/**
 * Guard untuk Route Handler khusus ADMIN.
 * Mengembalikan { session, error } (401 jika belum login, 403 jika bukan ADMIN).
 *
 * Contoh:
 *   const { session, error } = await requireAdmin(request);
 *   if (error) return error;
 */
export async function requireAdmin(request) {
  const { session, error } = await requireAuth(request);
  if (error) return { session: null, error };

  if (!isAdmin(session.user)) {
    return {
      session: null,
      error: NextResponse.json(
        { error: "Akses ditolak. Fitur ini hanya untuk admin." },
        { status: 403 },
      ),
    };
  }

  return { session, error: null };
}

/**
 * Guard untuk memeriksa kepemilikan resource berdasarkan userId.
 * Panggil SETELAH record ditemukan di DB (agar 404 tidak tertukar dengan 403).
 * Opsi:
 * - allowAdmin (default: true) -> set false untuk resource pribadi seperti /api/keranjang/[id]
 * - message -> pesan error 403 kustom bila diperlukan
 * Return: null bila diizinkan, atau NextResponse (403) bila ditolak.
 *
 * Contoh:
 *   const forbidden = verifyOwnership(session.user, item.userId, {
 *     allowAdmin: false,
 *     message: "Akses ditolak. Item keranjang ini bukan milikmu.",
 *   });
 *   if (forbidden) return forbidden;
 */
export function verifyOwnership(user, ownerUserId, options) {
  const {
    allowAdmin = true,
    message = "Akses ditolak. Kamu tidak memiliki izin untuk data ini.",
  } = options ?? {};

  if (!user?.id || !ownerUserId) {
    return NextResponse.json({ error: message }, { status: 403 });
  }

  if (allowAdmin && isAdmin(user)) {
    return null;
  }

  if (user.id === ownerUserId) {
    return null;
  }

  return NextResponse.json({ error: message }, { status: 403 });
}

/**
 * Guard untuk Server Component halaman privat pembeli (mis. /keranjang, /checkout, /pesanan, /profil).
 * JANGAN bungkus dalam try/catch karena redirect() bekerja via throw.
 */
export async function requirePageAuth(returnTo = "/") {
  const session = await getServerSession();
  if (!session?.user) {
    redirect(buildLoginRedirectUrl(returnTo));
  }
  return session;
}

/**
 * Guard untuk Server Component halaman /dashboard/* (khusus ADMIN).
 * JANGAN bungkus dalam try/catch karena redirect() bekerja via throw.
 * Contoh: const session = await requirePageAdmin("/dashboard/kategori");
 */
export async function requirePageAdmin(returnTo = DEFAULT_ADMIN_RETURN_TO) {
  const session = await getServerSession();
  if (!session?.user) {
    redirect(buildLoginRedirectUrl(returnTo));
  }
  if (!isAdmin(session.user)) {
    redirect(DEFAULT_FORBIDDEN_REDIRECT);
  }
  return session;
}
