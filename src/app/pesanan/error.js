"use client";

import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PesananError({ reset }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-storefront px-4 py-12">
      <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-xl border border-danger/30 bg-surface p-6 text-center">
        <div
          aria-hidden="true"
          className="flex size-12 items-center justify-center rounded-full bg-danger-tint text-danger"
        >
          <AlertCircle className="size-6" strokeWidth={1.75} />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-lg font-semibold text-foreground">
            Gagal Memuat Daftar Pesanan
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Terjadi gangguan saat mengambil data pesanan Anda. Silakan muat
            ulang beberapa saat lagi.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => reset?.()}
          className="min-h-11 min-w-11 px-5"
        >
          <RotateCcw className="size-4" strokeWidth={1.75} />
          <span>Coba Lagi</span>
        </Button>
      </div>
    </div>
  );
}
