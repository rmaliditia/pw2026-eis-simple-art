import Link from "next/link";
import { ArrowRight, Tag } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatAngka, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { hrefProduk } from "./productUtils";

const FOKUS =
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

function DaftarKosong() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-8 text-center">
      <Tag
        size={40}
        strokeWidth={1.75}
        aria-hidden="true"
        className="text-primary-decorative"
      />
      <div>
        <p className="text-sm font-semibold text-foreground">
          Belum ada penjualan per kategori
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Kontribusi omzet tiap kategori akan tampil setelah ada pesanan lunas.
        </p>
      </div>
      <Link
        href="/dashboard/kategori"
        className={cn(buttonVariants(), "h-auto min-h-11 px-4", FOKUS)}
      >
        Kelola Kategori
      </Link>
    </div>
  );
}

export default function CategorySalesCard({ kategori = [] }) {
  const daftar = Array.isArray(kategori) ? kategori : [];
  const totalOmzet = daftar.reduce(
    (acc, item) => acc + (item.totalPenjualan || 0),
    0,
  );
  const totalItem = daftar.reduce(
    (acc, item) => acc + (item.jumlahTerjual || 0),
    0,
  );
  const maksOmzet =
    daftar.length > 0
      ? Math.max(...daftar.map((item) => item.totalPenjualan || 0))
      : 0;

  return (
    <section
      aria-labelledby="penjualan-kategori-judul"
      className="flex min-w-0 flex-col"
    >
      <Card className="flex flex-1 flex-col gap-0 overflow-hidden rounded-xl border border-border-warm bg-surface py-0 shadow-none ring-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm px-4 py-2">
          <div>
            <h2
              id="penjualan-kategori-judul"
              className="pt-1 text-base font-semibold text-foreground"
            >
              Penjualan per Kategori
            </h2>
            <p className="pb-1 text-xs text-muted-foreground tabular-nums">
              {totalOmzet > 0
                ? `${formatRupiah(totalOmzet)} · ${formatAngka(totalItem)} item terjual`
                : "Kontribusi omzet berdasarkan pesanan dibayar"}
            </p>
          </div>
          {daftar.length > 0 && (
            <Link
              href="/dashboard/kategori"
              className={cn(
                buttonVariants({ variant: "link" }),
                "h-auto min-h-11 px-1",
                FOKUS,
              )}
            >
              Kelola Kategori
              <ArrowRight aria-hidden="true" />
            </Link>
          )}
        </div>

        {totalOmzet === 0 ? (
          <DaftarKosong />
        ) : (
          <ul className="divide-y divide-border-warm">
            {daftar.map((item, idx) => {
              const omzet = item.totalPenjualan || 0;
              const porsi =
                totalOmzet > 0 ? Math.round((omzet / totalOmzet) * 100) : 0;
              const lebarBar =
                maksOmzet > 0 && omzet > 0
                  ? Math.max(6, Math.round((omzet / maksOmzet) * 100))
                  : 0;

              return (
                <li key={item.id}>
                  <Link
                    href={hrefProduk({ kategori: item.slug })}
                    className={cn(
                      "flex min-h-11 flex-col gap-1.5 px-4 py-3 transition-colors hover:bg-admin",
                      omzet === 0 && "opacity-70",
                      FOKUS,
                    )}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="truncate text-sm font-medium text-foreground">
                        {item.nama}
                      </span>
                      <span className="shrink-0 text-sm font-semibold text-foreground tabular-nums">
                        {formatRupiah(omzet)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums">
                      <span>{formatAngka(item.jumlahTerjual)} item terjual</span>
                      <span>{porsi}% omzet</span>
                    </div>

                    <div
                      aria-hidden="true"
                      className="h-1.5 w-full overflow-hidden rounded-full bg-admin"
                    >
                      {lebarBar > 0 && (
                        <div
                          style={{ width: `${lebarBar}%` }}
                          className={cn(
                            "h-full rounded-full",
                            idx === 0 ? "bg-primary" : "bg-secondary",
                          )}
                        />
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </section>
  );
}