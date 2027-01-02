import Link from "next/link";
import { ArrowRight, CheckCircle2, Package } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatAngka } from "@/lib/format";
import { cn } from "@/lib/utils";
import { FotoProduk } from "./ProductIdentity";
import { BATAS_STOK_MENIPIS, hrefProduk, infoStok } from "./productUtils";

const FOKUS =
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

function SemuaStokAman() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-8 text-center">
      <span
        aria-hidden="true"
        className="inline-flex size-12 items-center justify-center rounded-full bg-secondary-tint text-secondary"
      >
        <CheckCircle2 size={24} strokeWidth={1.75} />
      </span>
      <div>
        <p className="text-sm font-semibold text-foreground">
          Semua stok produk aktif aman
        </p>
        <p className="mt-1 max-w-xs text-sm text-muted-foreground">
          Tidak ada produk tayang dengan stok habis atau tersisa 1–
          {BATAS_STOK_MENIPIS} pcs.
        </p>
      </div>
    </div>
  );
}

export default function LowStockCard({ stokPerluPerhatian }) {
  const {
    total = 0,
    habis = 0,
    menipis = 0,
    items = [],
  } = stokPerluPerhatian ?? {};

  const ringkasan = [];
  if (habis > 0) ringkasan.push(`${formatAngka(habis)} habis`);
  if (menipis > 0) ringkasan.push(`${formatAngka(menipis)} menipis`);

  return (
    <section
      aria-labelledby="perlu-restok-judul"
      className="flex min-w-0 flex-col"
    >
      <Card className="flex flex-1 flex-col gap-0 overflow-hidden rounded-xl border border-border-warm bg-surface py-0 shadow-none ring-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm px-4 py-2">
          <div>
            <h2
              id="perlu-restok-judul"
              className="pt-1 text-base font-semibold text-foreground"
            >
              Perlu Restok
            </h2>
            <p className="pb-1 text-xs text-muted-foreground tabular-nums">
              {ringkasan.length > 0
                ? `Produk aktif stok ≤ ${BATAS_STOK_MENIPIS} pcs: ${ringkasan.join(" · ")}`
                : `Pantau produk aktif dengan stok ≤ ${BATAS_STOK_MENIPIS} pcs`}
            </p>
          </div>
          {total > 0 && (
            <Link
              href={hrefProduk({ status: "aktif", sort: "stok_asc" })}
              className={cn(
                buttonVariants({ variant: "link" }),
                "h-auto min-h-11 px-1",
                FOKUS,
              )}
            >
              {total > items.length
                ? `Lihat Semua (${formatAngka(total)})`
                : "Kelola Stok"}
              <ArrowRight aria-hidden="true" />
            </Link>
          )}
        </div>

        {items.length === 0 ? (
          <SemuaStokAman />
        ) : (
          <ul className="divide-y divide-border-warm">
            {items.map((item) => {
              const statusStok = infoStok(item.stok);
              const hariPo =
                Number.isInteger(item.estimasiHariPo) &&
                item.estimasiHariPo > 0
                  ? item.estimasiHariPo
                  : null;
              const meta = [
                item.kategori?.nama,
                hariPo ? `PO ${hariPo} hari` : null,
                item.bisaCustom ? "Custom" : null,
              ]
                .filter(Boolean)
                .join(" · ");

              return (
                <li key={item.id}>
                  <Link
                    href={hrefProduk({ cari: item.nama })}
                    className={cn(
                      "flex min-h-11 items-center gap-3 px-4 py-3 transition-colors hover:bg-admin",
                      FOKUS,
                    )}
                  >
                    {item.gambarUrl ? (
                      <FotoProduk url={item.gambarUrl} nama={item.nama} />
                    ) : (
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border-warm bg-admin text-muted-foreground">
                        <Package
                          size={18}
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {item.nama}
                      </p>
                      {meta && (
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {meta}
                        </p>
                      )}
                    </div>

                    <Badge
                      variant="outline"
                      className={cn(
                        "h-auto shrink-0 border-transparent px-2.5 py-1 text-xs tabular-nums",
                        statusStok.className,
                      )}
                    >
                      {statusStok.label}
                    </Badge>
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