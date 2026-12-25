"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function KeranjangError({ error, reset }) {
  useEffect(() => {
    console.error("Keranjang page error:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-storefront px-4 py-8">
      <Card className="w-full max-w-md bg-surface border-danger rounded-xl">
        <CardContent className="p-6 flex flex-col items-center text-center gap-4">
          <div className="size-12 rounded-full bg-danger-tint text-danger flex items-center justify-center">
            <AlertCircle
              className="size-6"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <h1 className="text-lg font-semibold text-foreground">
              Keranjang belanja sedang sulit dimuat
            </h1>
            <p className="text-sm text-muted-foreground">
              Terjadi kendala saat mengambil data keranjangmu. Silakan coba muat
              ulang halaman ini.
            </p>
          </div>

          <div className="w-full flex flex-col sm:flex-row gap-2.5 pt-1">
            <Button
              type="button"
              onClick={() => reset()}
              className="min-h-11 flex-1 gap-2"
            >
              <RotateCcw
                className="size-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              Coba Lagi
            </Button>

            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/katalog" />}
              className="min-h-11 flex-1 border-border-control"
            >
              Kembali ke Katalog
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
