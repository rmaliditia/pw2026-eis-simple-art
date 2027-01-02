import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatAngka, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

const FOKUS =
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

function labelStok(stok) {
  if (stok <= 0) {
    return { teks: "Stok habis", kelas: "font-medium text-danger" };
  }
  if (stok <= 3) {
    return {
      teks: `Sisa ${formatAngka(stok)}`,
      kelas: "font-medium text-warning-text",
    };
  }
  return {
    teks: `Stok ${formatAngka(stok)}`,
    kelas: "text-muted-foreground",
  };
}

function DaftarKosong() {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
      <Package
        size={40}
        strokeWidth={1.75}
        aria-hidden="true"
        className="text-primary-decorative"
      />
      <div>
        <p className="text-sm font-semibold text-foreground">
          Belum ada produk terjual
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Daftar produk terlaris akan muncul setelah ada pesanan yang lunas.
        </p>
      </div>
      <Link
        href="/dashboard/produk"
        className={cn(buttonVariants(), "h-auto min-h-11 px-4", FOKUS)}
      >
        Kelola Produk
      </Link>
    </div>
  );
}

export default function TopProducts({ produk = [] }) {
  const daftar = Array.isArray(produk) ? produk : [];
  const maksTerjual =
    daftar.length > 0
      ? Math.max(...daftar.map((item) => item.jumlahTerjual || 0))
      : 0;

  return (
    <section aria-labelledby="produk-terlaris-judul">
      <Card className="gap-0 border border-border-warm bg-surface py-0 shadow-none ring-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm px-4 py-2">
          <h2
            id="produk-terlaris-judul"
            className="py-2 text-base font-semibold text-foreground"
          >
            Produk Terlaris
          </h2>
          {daftar.length > 0 && (
            <Link
              href="/dashboard/produk"
              className={cn(
                buttonVariants({ variant: "link" }),
                "h-auto min-h-11 px-1",
                FOKUS,
              )}
            >
              Kelola Produk
              <ArrowRight aria-hidden="true" />
            </Link>
          )}
        </div>

        {daftar.length === 0 ? (
          <DaftarKosong />
        ) : (
          <ol className="divide-y divide-border-warm">
            {daftar.map((item, idx) => {
              const infoStok = labelStok(item.stok);
              const lebarBar =
                maksTerjual > 0
                  ? Math.max(
                      8,
                      Math.round((item.jumlahTerjual / maksTerjual) * 100),
                    )
                  : 0;

              return (
                <li key={item.id}>
                  <Link
                    href={`/dashboard/produk?cari=${encodeURIComponent(item.nama)}`}
                    className={cn(
                      "flex items-start gap-3 px-4 py-3 transition-colors hover:bg-admin",
                      FOKUS,
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-2.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums",
                        idx === 0
                          ? "bg-primary/15 text-primary"
                          : "bg-admin text-muted-foreground",
                      )}
                    >
                      {idx + 1}
                    </span>

                    <div className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-border-warm bg-admin">
                      {item.gambarUrl ? (
                        <Image
                          src={item.gambarUrl}
                          alt={item.nama}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center text-muted-foreground">
                          <Package
                            size={18}
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-medium text-foreground">
                          {item.nama}
                        </p>
                        <p className="shrink-0 text-sm font-semibold text-foreground tabular-nums">
                          {formatRupiah(item.totalPenjualan)}
                        </p>
                      </div>

                      <div className="mt-0.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs tabular-nums">
                        <span className="text-muted-foreground">
                          {formatAngka(item.jumlahTerjual)} item terjual
                        </span>
                        <span className={infoStok.kelas}>{infoStok.teks}</span>
                      </div>

                      <div
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-admin"
                      >
                        <div
                          style={{ width: `${lebarBar}%` }}
                          className="h-full rounded-full bg-primary"
                        />
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>
        )}
      </Card>
    </section>
  );
}
