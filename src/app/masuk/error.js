// src/app/masuk/error.js
"use client";

import Link from "next/link";
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function MasukError({ reset }) {
  return (
    <div className="flex min-h-dvh w-full flex-col bg-storefront text-(--text-primary)">
      <header className="w-full border-b border-border-warm bg-surface">
        <div className="mx-auto grid w-full max-w-5xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-2 sm:px-6 lg:px-8">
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

          <span className="text-base font-semibold whitespace-nowrap text-(--text-primary)">
            Ei&apos;s Simple Art
          </span>

          <div aria-hidden="true" />
        </div>
      </header>

      <main className="flex flex-1 flex-col justify-center px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <Card
          role="alert"
          aria-live="assertive"
          className="mx-auto w-full max-w-md rounded-xl border border-danger bg-surface py-0 shadow-none"
        >
          <CardContent className="flex flex-col items-center gap-5 p-5 text-center sm:p-6">
            <div className="flex size-12 items-center justify-center rounded-full bg-danger-tint text-danger">
              <AlertTriangle
                className="size-6 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <h1 className="text-xl font-semibold tracking-tight text-(--text-primary)">
                Halaman Masuk Sedang Terkendala
              </h1>
              <p className="text-sm leading-relaxed text-(--text-muted)">
                Layanan masuk belum dapat dimuat saat ini. Silakan coba muat
                ulang halaman atau kembali ke beranda terlebih dahulu.
              </p>
            </div>

            <div className="flex w-full flex-col gap-2.5">
              <Button
                type="button"
                onClick={() => reset()}
                className="h-12 min-h-11 w-full rounded-lg bg-primary px-4 text-sm font-medium text-white shadow-none transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                <RotateCcw
                  className="size-4 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Coba Lagi</span>
              </Button>

              <Button
                variant="outline"
                render={<Link href="/" />}
                nativeButton={false}
                className="h-12 min-h-11 w-full rounded-lg border border-border-control bg-surface px-4 text-sm font-medium text-(--text-primary) shadow-none transition-colors duration-150 hover:bg-storefront hover:text-(--text-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                Kembali ke Beranda
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}