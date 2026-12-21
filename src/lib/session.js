import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

/**
 * Mengambil sesi aktif di Server Component / Server Action / Route Handler.
 * Dibungkus React cache() agar layout dan page dalam 1 request berbagi hasil query.
 */
export const getServerSession = cache(async () => {
  return auth.api.getSession({
    headers: await headers(),
  });
});

/**
 * Guard untuk Route Handler yang wajib login (USER atau ADMIN).
 * Mengembalikan { session, error }. Jika error ada, langsung return error tersebut.
 */
export async function requireAuth(request) {
  const session = request
    ? await auth.api.getSession({ headers: request.headers })
    : await getServerSession();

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
 */
export async function requireAdmin(request) {
  const { session, error } = await requireAuth(request);
  if (error) return { session: null, error };

  if (session.user.role !== "ADMIN") {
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
 * Guard untuk Server Component halaman privat pembeli (mis. /keranjang, /checkout, /pesanan, /profil).
 */
export async function requirePageAuth(returnTo = "/") {
  const session = await getServerSession();
  if (!session?.user) {
    redirect(`/masuk?returnTo=${encodeURIComponent(returnTo)}`);
  }
  return session;
}

/**
 * Guard untuk Server Component halaman /dashboard/* (khusus ADMIN).
 */
export async function requirePageAdmin() {
  const session = await getServerSession();
  if (!session?.user) {
    redirect(`/masuk?returnTo=${encodeURIComponent("/dashboard")}`);
  }
  if (session.user.role !== "ADMIN") {
    redirect("/");
  }
  return session;
}
