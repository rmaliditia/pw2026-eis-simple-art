"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";

export default function ProfilError({ error, reset }) {
  useEffect(() => {
    console.error("[ProfilError]", error);
  }, [error]);

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <div
        role="alert"
        className="flex flex-col items-center gap-4 rounded-xl border border-[var(--danger)] bg-[var(--surface)] p-6 text-center"
      >
        <div
          aria-hidden="true"
          className="flex size-12 items-center justify-center rounded-full bg-[var(--danger-tint)] text-[var(--danger)]"
        >
          <AlertCircle className="size-6" strokeWidth={1.75} />
        </div>

        <div className="space-y-1">
          <h1 className="text-lg font-semibold text-[var(--text-primary)]">
            Halaman profil sedang sulit dimuat
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Terjadi kendala saat mengambil data akun Anda. Silakan coba lagi
            beberapa saat.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--primary)] px-5 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
          >
            Coba Lagi
          </button>

          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--border-control)] bg-[var(--surface)] px-5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-storefront)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
