"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function CheckoutError({ reset }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-storefront px-4 py-12">
      <Card className="w-full max-w-md rounded-xl border border-danger bg-surface py-0 ring-0">
        <CardContent className="flex flex-col items-center gap-4 px-6 py-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-tint text-danger">
            <AlertTriangle
              className="h-6 w-6"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-lg font-semibold text-foreground">
              Halaman Checkout Gagal Dimuat
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Daftar wilayah sedang sulit dimuat. Silakan coba beberapa saat
              lagi.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 pt-2 sm:flex-row">
            <Button
              type="button"
              onClick={() => reset()}
              className="min-h-11 flex-1 rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              <RotateCcw
                className="mr-2 h-4 w-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              Coba Lagi
            </Button>

            <Button
              render={<Link href="/keranjang" />}
              nativeButton={false}
              variant="outline"
              className="min-h-11 flex-1 rounded-lg border-border-control bg-surface text-sm font-medium text-foreground hover:bg-storefront focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              Kembali ke Keranjang
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
