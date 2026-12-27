"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, Home, RotateCcw } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]";

export default function KatalogError({ error, reset }) {
  useEffect(() => {
    console.error("Halaman /katalog error:", error);
  }, [error]);

  return (
    <section
      aria-labelledby="katalog-error-heading"
      className="mx-auto flex min-h-[60dvh] w-full max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8"
    >
      <Card
        role="alert"
        className="w-full max-w-md rounded-xl border border-danger bg-surface py-0 ring-0 [--card-spacing:0px]"
      >
        <CardContent className="flex flex-col items-center gap-4 p-6 text-center sm:p-8">
          <span
            aria-hidden="true"
            className="flex size-12 items-center justify-center rounded-full bg-danger-tint text-danger"
          >
            <AlertCircle strokeWidth={1.75} className="size-6" />
          </span>

          <div className="space-y-1.5">
            <h1
              id="katalog-error-heading"
              className="text-lg font-semibold text-foreground"
            >
              Katalog Produk Sedang Sulit Dimuat
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Maaf, terjadi gangguan saat mengambil daftar produk. Silakan coba
              muat ulang halaman atau kembali ke beranda terlebih dahulu.
            </p>
          </div>

          <div className="mt-2 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Button
              type="button"
              onClick={() => reset()}
              className={`h-auto min-h-11 min-w-11 gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary-hover ${FOCUS_RING}`}
            >
              <RotateCcw
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-4"
              />
              <span>Coba Lagi</span>
            </Button>

            <Button
              variant="outline"
              render={<Link href="/" />}
              nativeButton={false}
              className={`h-auto min-h-11 min-w-11 gap-2 rounded-lg border-border-control bg-surface px-5 py-2.5 text-sm font-medium text-foreground hover:bg-storefront hover:text-primary ${FOCUS_RING}`}
            >
              <Home aria-hidden="true" strokeWidth={1.75} className="size-4" />
              <span>Kembali ke Beranda</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
