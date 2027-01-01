"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { WILAYAH_ERROR_MESSAGE } from "@/lib/wilayah";
import CheckoutHeader from "@/components/checkout/CheckoutHeader";

export default function CheckoutError({ reset }) {
  return (
    <div className="min-h-screen bg-storefront">
      <CheckoutHeader activeStep={2} />

      <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-12 sm:px-6">
        <Card className="w-full rounded-xl border border-danger bg-surface py-0 ring-0">
          <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-tint text-danger">
              <AlertTriangle
                className="h-6 w-6"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-lg font-semibold text-foreground">
                Halaman Checkout Gagal Dimuat
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {WILAYAH_ERROR_MESSAGE}
              </p>
            </div>

            <div className="flex w-full flex-col gap-2.5 pt-2 sm:flex-row sm:justify-center">
              <Button
                type="button"
                onClick={() => reset()}
                className="min-h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-focus-ring"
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
                className="min-h-11 rounded-lg border-border-control bg-surface px-5 text-sm font-medium text-foreground hover:bg-storefront focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                Kembali ke Keranjang
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
