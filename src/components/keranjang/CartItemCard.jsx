"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function CartItemCard({
  item,
  isUpdating,
  onChangeQty,
  onRequestDelete,
}) {
  const { produk } = item;
  const maxQty = produk?.stok ?? 0;
  const isUnavailable = !produk || !produk.isAktif || maxQty <= 0;
  const isOverStock = !isUnavailable && item.jumlah > maxQty;
  const isLowStock = !isUnavailable && maxQty >= 1 && maxQty <= 3;

  return (
    <Card className="bg-surface border border-border-warm rounded-xl ring-0 py-0">
      <CardContent className="p-3 sm:p-4 flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <Link href={`/produk/${produk.slug}`} className="shrink-0 rounded-lg">
            <img
              src={produk.gambarUrl}
              alt={produk.nama}
              className="size-[72px] rounded-lg object-cover border border-border-warm"
            />
          </Link>

          <div className="flex-1 min-w-0 flex flex-col gap-1.5">
            <Link
              href={`/produk/${produk.slug}`}
              className="text-sm font-medium text-foreground hover:text-primary hover:underline line-clamp-2"
            >
              {produk.nama}
            </Link>

            {item.pilihanWarna && (
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge
                  variant="outline"
                  className="border-border-warm bg-storefront text-muted-foreground"
                >
                  Warna: {item.pilihanWarna}
                </Badge>
              </div>
            )}

            {produk.bisaCustom && item.catatanCustom && (
              <p className="text-xs font-medium text-muted-foreground bg-storefront border border-border-warm rounded-lg px-2.5 py-1.5 break-words">
                Catatan custom: {item.catatanCustom}
              </p>
            )}

            <p className="text-base font-semibold text-foreground tabular-nums">
              {formatRupiah(produk.harga)}
            </p>

            {isUnavailable ? (
              <p className="text-xs font-medium text-danger">
                Stok produk habis atau tidak tersedia. Hapus item untuk lanjut
                checkout.
              </p>
            ) : isOverStock ? (
              <p className="text-xs font-medium text-danger">
                Jumlah melebihi stok tersedia (sisa {maxQty} pcs).
              </p>
            ) : isLowStock ? (
              <span className="w-fit rounded-full bg-warning-bg text-warning-text px-2.5 py-0.5 text-xs font-medium">
                Stok terbatas: sisa {maxQty} pcs
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2.5 border-t border-border-warm">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={isUpdating}
            onClick={() => onRequestDelete(item)}
            aria-label={`Hapus ${produk.nama} dari keranjang`}
            className="min-h-11 min-w-11 rounded-lg text-danger hover:bg-danger-tint hover:text-danger"
          >
            <Trash2 className="size-5" strokeWidth={1.75} aria-hidden="true" />
          </Button>

          <div
            role="group"
            aria-label={`Jumlah ${produk.nama}`}
            className="flex items-center gap-1.5"
          >
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={isUpdating || item.jumlah <= 1}
              onClick={() => onChangeQty(item.id, item.jumlah - 1)}
              aria-label="Kurangi jumlah"
              className="min-h-11 min-w-11 rounded-lg border-border-control bg-surface text-foreground hover:bg-storefront"
            >
              <Minus className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </Button>

            <span className="min-w-8 text-center text-sm font-semibold text-foreground tabular-nums">
              {item.jumlah}
            </span>

            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={isUpdating || isUnavailable || item.jumlah >= maxQty}
              onClick={() => onChangeQty(item.id, item.jumlah + 1)}
              aria-label="Tambah jumlah"
              className="min-h-11 min-w-11 rounded-lg border-border-control bg-surface text-foreground hover:bg-storefront"
            >
              <Plus className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
