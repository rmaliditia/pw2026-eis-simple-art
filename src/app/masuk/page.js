// src/app/masuk/page.js
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import AuthCard from "@/components/auth/AuthCard";
import {
  AUTH_MODES,
  mapAuthError,
  resolvePostAuthUrl,
  sanitizeReturnTo,
} from "@/components/auth/auth-helpers";
import { getServerSession } from "@/lib/session";

export const metadata = {
  title: "Masuk & Daftar",
  description:
    "Masuk atau buat akun baru untuk menyimpan keranjang, memesan produk rajut handmade, dan memantau status pesananmu di Ei's Simple Art.",
};

function getSingleParam(value) {
  if (Array.isArray(value)) return value[0] ?? "";
  return typeof value === "string" ? value : "";
}

export default async function MasukPage({ searchParams }) {
  const params = (await searchParams) ?? {};
  const rawReturnTo = getSingleParam(params.returnTo);
  const rawError = getSingleParam(params.error);
  const rawTab = getSingleParam(params.tab).trim().toLowerCase();

  const safeReturnTo = sanitizeReturnTo(rawReturnTo);
  const session = await getServerSession();

  if (session?.user) {
    redirect(resolvePostAuthUrl(safeReturnTo, session.user.role));
  }

  const initialError = rawError ? mapAuthError(rawError, "google") : null;
  const initialTab =
    rawTab === AUTH_MODES.DAFTAR ? AUTH_MODES.DAFTAR : AUTH_MODES.MASUK;

  return (
    <div className="flex min-h-dvh w-full flex-col bg-storefront text-(--text-primary)">
      <header className="w-full border-b border-border-warm bg-surface">
        <div className="mx-auto grid h-16 w-full max-w-5xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 sm:px-6 lg:px-8">
          <Button
            variant="ghost"
            render={<Link href="/" />}
            nativeButton={false}
            className="min-h-11 justify-self-start rounded-lg px-2 text-sm font-medium text-(--text-primary) hover:bg-storefront hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            <ArrowLeft
              className="size-4 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="whitespace-nowrap">Kembali</span>
          </Button>

          <Link
            href="/"
            className="inline-flex min-h-11 shrink-0 items-center rounded-lg text-lg font-semibold tracking-tight whitespace-nowrap text-[var(--text-primary)] transition-colors hover:text-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] md:text-xl"
          >
            Ei&apos;s Simple Art
          </Link>

          <div aria-hidden="true" />
        </div>
      </header>

      <main className="flex flex-1 flex-col justify-center px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <AuthCard
          returnTo={safeReturnTo}
          initialError={initialError}
          initialTab={initialTab}
        />
      </main>
    </div>
  );
}