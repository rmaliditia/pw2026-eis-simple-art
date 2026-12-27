// src/app/error.js
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HomeError({ error, reset }) {
  useEffect(() => {
    console.error("[HomeError]", error);
  }, [error]);

  return (
    <div className="mx-auto flex w-full max-w-2xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div
        role="alert"
        className="flex w-full flex-col items-center gap-5 rounded-2xl border border-[var(--danger)] bg-[var(--surface)] p-6 text-center sm:p-8"
      >
        <div
          aria-hidden="true"
          className="flex size-12 items-center justify-center rounded-full bg-[var(--danger-tint)] text-[var(--danger)]"
        >
          <AlertCircle className="size-6" strokeWidth={1.75} />
        </div>

        <div className="space-y-2">
          <h1 className="text-lg font-semibold tracking-tight text-[var(--text-primary)] sm:text-xl">
            Halaman beranda sedang sulit dimuat
          </h1>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-[var(--text-muted)]">
            Mohon maaf, terjadi kendala sementara saat mengambil daftar koleksi
            Ei&apos;s Simple Art. Silakan muat ulang atau langsung jelajahi
            halaman katalog kami.
          </p>
        </div>

        <div className="flex w-full flex-col items-stretch justify-center gap-3 pt-1 sm:w-auto sm:flex-row sm:items-center">
          <Button
            type="button"
            onClick={() => reset()}
            className="h-auto min-h-11 rounded-lg bg-[var(--primary)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--primary-hover)] focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
          >
            <RefreshCw
              className="size-4"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            Coba Lagi
          </Button>

          <Button
            variant="outline"
            render={<Link href="/katalog" />}
            nativeButton={false}
            className="h-auto min-h-11 rounded-lg border-[var(--border-control)] bg-[var(--surface)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-storefront)] focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
          >
            Lihat Katalog
          </Button>
        </div>
      </div>
    </div>
  );
}
