"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRupiah } from "@/lib/format";

export default function OrderSummaryCard({ items = [] }) {
  const totalBarang = items.reduce((sum, item) => sum + item.jumlah, 0);

  return (
    <Card className="rounded-xl border border-border-warm bg-surface py-0 ring-0">
      <CardHeader className="px-5 pt-5 pb-0">
        <CardTitle className="text-base font-semibold text-foreground">
          Ringkasan Pesanan ({totalBarang} barang)
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3 p-5">
        {items.map((item, index) => {
          const itemSubtotal = (item.produk?.harga || 0) * item.jumlah;
          const labelVarian = item.pilihanWarna
            ? ` (${item.pilihanWarna})`
            : "";
          const showCustomNote =
            Boolean(item.produk?.bisaCustom) &&
            Boolean(item.catatanCustom?.trim());
          const isLast = index === items.length - 1;

          return (
            <div
              key={item.id}
              className={`space-y-1.5 ${
                !isLast ? "border-b border-border-warm pb-3" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-3 text-sm">
                <span className="text-pretty text-foreground">
                  {item.produk?.nama}
                  {labelVarian} &times; {item.jumlah}
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-foreground">
                  {formatRupiah(itemSubtotal)}
                </span>
              </div>

              {item.produk?.estimasiHariPo ? (
                <p className="text-xs font-medium text-warning-text">
                  Pre-Order {item.produk.estimasiHariPo} hari kerja
                </p>
              ) : null}

              {showCustomNote && (
                <p className="rounded-lg border border-border-warm bg-storefront px-2.5 py-1.5 text-xs text-muted-foreground">
                  Catatan custom: {item.catatanCustom}
                </p>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
