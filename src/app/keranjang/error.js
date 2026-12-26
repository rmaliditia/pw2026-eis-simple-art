"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function KeranjangError({ error, reset }) {
  useEffect(() => {
    console.error("Halaman /keranjang error:", error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-storefront px-4 py-10 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md rounded-xl border border-danger bg-surface py-0 ring-0">
        <CardContent className="flex flex-col items-center gap-4 p-6 text-center sm:p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-tint text-danger">
            <AlertCircle
              className="h-6 w-6"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-lg font-semibold text-foreground">
              Keranjang Belanja Sedang Sulit Dimuat
            </h1>
            <p className="text-sm text-muted-foreground">
              Maaf, terjadi gangguan saat mengambil isi keranjangmu. Tenang,
              daftar belanjamu tetap tersimpan aman. Silakan coba muat ulang.
            </p>
          </div>

          <div className="mt-2 flex w-full flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Button
              type="button"
              onClick={() => reset()}
              className="min-h-11 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
            >
              <RotateCcw
                className="mr-2 h-4 w-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              Coba Lagi
            </Button>

            <Button
              variant="outline"
              render={<Link href="/katalog" />}
              nativeButton={false}
              className="min-h-11 rounded-lg border-border-control bg-surface px-5 text-sm font-medium text-foreground hover:bg-storefront"
            >
              Kembali ke Katalog
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
