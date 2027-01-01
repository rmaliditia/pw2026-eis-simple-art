// src/components/pesanan/PesananEmptyState.jsx

import Link from "next/link";
import { Package, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PesananEmptyState({
  isFiltered = false,
  onResetFilter,
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-border-warm bg-surface px-6 py-12 text-center">
      <div
        aria-hidden="true"
        className="flex size-14 items-center justify-center rounded-full bg-storefront text-primary-decorative"
      >
        <Package className="size-7" strokeWidth={1.75} />
      </div>

      <div className="max-w-sm space-y-1.5">
        <h2 className="text-base font-semibold text-foreground">
          {isFiltered
            ? "Tidak Ada Pesanan pada Filter Ini"
            : "Belum Ada Pesanan"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {isFiltered
            ? "Coba pilih tab status lain atau lihat seluruh riwayat pesanan Anda."
            : "Yuk, jelajahi produk rajut tangan handmade dan alat merajut kami di katalog."}
        </p>
      </div>

      {isFiltered ? (
        <Button
          type="button"
          variant="outline"
          onClick={onResetFilter}
          className="min-h-11 min-w-11 border-border-control px-5"
        >
          Tampilkan Semua Pesanan
        </Button>
      ) : (
        <Button
          render={<Link href="/katalog" />}
          nativeButton={false}
          className="min-h-11 min-w-11 px-5"
        >
          <ShoppingBag className="size-4" strokeWidth={1.75} />
          <span>Jelajahi Katalog</span>
        </Button>
      )}
    </div>
  );
}
