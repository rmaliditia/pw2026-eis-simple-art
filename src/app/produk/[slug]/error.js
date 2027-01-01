"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ProductDetailError({ error, reset }) {
  return (
    <main className="mx-auto flex min-h-[50vh] max-w-xl flex-col items-center justify-center px-4 py-12 text-center">
      <h1 className="text-xl font-semibold text-[var(--text-primary)]">
        Gagal memuat detail produk
      </h1>
      <p className="mt-2 text-sm text-[var(--text-muted)]">
        {error?.message || "Terjadi kendala saat mengambil data produk. Silakan coba lagi."}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button type="button" onClick={() => reset()} className="min-h-11">
          Coba Lagi
        </Button>
        <Button
          type="button"
          variant="outline"
          nativeButton={false}
          render={<Link href="/katalog" />}
          className="min-h-11"
        >
          Kembali ke Katalog
        </Button>
      </div>
    </main>
  );
}
