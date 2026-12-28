"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

import {
  AlertCircle,
  AlertTriangle,
  Check,
  Loader2,
  MessageSquareText,
  Minus,
  Package,
  Plus,
  Trash2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";

export default function CartItemCard({
  item,
  isSelected = false,
  totalQtyForProduk = 0,
  isUpdating = false,
  isProdukLocked = false,
  isDeleting = false,
  onToggleSelect,
  onUpdateQuantity,
  onRequestDelete,
}) {
  const [imageError, setImageError] = useState(false);

  const produk = item?.produk ?? null;
  const namaProduk = produk?.nama ?? "Produk tidak tersedia";
  const slugProduk = produk?.slug ?? null;
  const gambarUrl = produk?.gambarUrl ?? null;
  const hargaSatuan = typeof produk?.harga === "number" ? produk.harga : 0;
  const stok = typeof produk?.stok === "number" ? produk.stok : 0;
  const jumlah = typeof item?.jumlah === "number" ? item.jumlah : 1;
  const subtotalItem = hargaSatuan * jumlah;

  const isUnavailable = !produk || !produk.isAktif;
  const isOutOfStock = !isUnavailable && stok <= 0;

  const otherItemsQty = Math.max(0, totalQtyForProduk - jumlah);
  const maxAllowedForItem = isUnavailable
    ? 0
    : Math.max(0, stok - otherItemsQty);
  const isSingleRowOverStock = !isUnavailable && !isOutOfStock && jumlah > stok;
  const isCrossVariantOverStock =
    !isUnavailable &&
    !isOutOfStock &&
    !isSingleRowOverStock &&
    totalQtyForProduk > stok;
  const isOverStock = isSingleRowOverStock || isCrossVariantOverStock;
  const isLowStock =
    !isUnavailable && !isOutOfStock && !isOverStock && stok >= 1 && stok <= 3;

  const isBusy = isUpdating || isProdukLocked || isDeleting;

  const canDecrease =
    !isUnavailable &&
    !isOutOfStock &&
    !isBusy &&
    (isOverStock ? maxAllowedForItem >= 1 : jumlah > 1);

  const targetDecreaseQty = isOverStock
    ? Math.max(1, Math.min(jumlah - 1, maxAllowedForItem))
    : Math.max(1, jumlah - 1);

  const canIncrease =
    !isUnavailable && !isOutOfStock && !isBusy && jumlah < maxAllowedForItem;

  const thumbnailContent =
    gambarUrl && !imageError ? (
      <Image
        src={gambarUrl}
        alt={namaProduk}
        width={80}
        height={80}
        sizes="(min-width: 640px) 80px, 72px"
        onError={() => setImageError(true)}
        className={`h-full w-full object-cover ${
          isUnavailable || isOutOfStock ? "opacity-60" : ""
        }`}
      />
    ) : (
      <div className="flex h-full w-full items-center justify-center bg-storefront text-muted-foreground">
        <Package className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
      </div>
    );

  const focusLinkClasses =
    "rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

  let stockIssueMessage = null;
  if (isUnavailable) {
    stockIssueMessage =
      "Produk ini sedang tidak tersedia. Hapus atau batalkan centang untuk melanjutkan checkout.";
  } else if (isOutOfStock) {
    stockIssueMessage =
      "Stok produk sedang habis. Hapus atau batalkan centang untuk melanjutkan checkout.";
  } else if (isOverStock) {
    if (maxAllowedForItem <= 0) {
      stockIssueMessage = `Stok produk (${stok} pcs) sudah terpakai oleh varian atau catatan lain di keranjang. Kurangi varian lain atau hapus item ini.`;
    } else if (otherItemsQty > 0) {
      stockIssueMessage = `Total produk ini di keranjang (${totalQtyForProduk} pcs) melebihi stok ${stok} pcs karena ${otherItemsQty} pcs ada di varian/catatan lain. Maksimal ${maxAllowedForItem} pcs untuk item ini.`;
    } else {
      stockIssueMessage = `Jumlah di keranjang (${jumlah} pcs) melebihi sisa stok (${stok} pcs). Kurangi ke maksimal ${maxAllowedForItem} pcs.`;
    }
  }

  return (
    <Card
      className={`rounded-xl border bg-surface py-0 ring-0 transition-colors ${
        isUnavailable || isOutOfStock
          ? "border-danger/60"
          : isOverStock
            ? "border-warning-text/60"
            : isSelected
              ? "border-primary/45"
              : "border-border-warm"
      }`}
    >
      <CardContent className="p-3 sm:p-4">
        {/* Bagian Atas: Checkbox + Foto + Info Produk + Tombol Hapus di Kanan Atas */}
        <div className="flex items-start gap-2.5 sm:gap-3">
          {/* Checkbox Pilih Produk (Target Sentuh >= 44x44 px) */}
          <button
            type="button"
            role="checkbox"
            aria-checked={isSelected}
            aria-label={
              isSelected
                ? `Batalkan pilihan ${namaProduk}`
                : `Pilih ${namaProduk}`
            }
            disabled={isDeleting}
            onClick={() => onToggleSelect?.(item.id)}
            className="-ml-2 mt-2 flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50 sm:-ml-1.5 sm:mt-2.5"
          >
            <span
              aria-hidden="true"
              className={`flex h-5 w-5 items-center justify-center rounded-[5px] border-2 transition-colors ${
                isSelected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border-control bg-surface text-transparent hover:border-primary"
              }`}
            >
              <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
            </span>
          </button>

          {/* Thumbnail Produk */}
          {slugProduk && !isUnavailable ? (
            <Link
              href={`/produk/${slugProduk}`}
              aria-label={`Lihat detail ${namaProduk}`}
              className={`block h-[72px] w-[72px] shrink-0 overflow-hidden border border-border-warm bg-storefront sm:h-20 sm:w-20 ${focusLinkClasses}`}
            >
              {thumbnailContent}
            </Link>
          ) : (
            <div className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-lg border border-border-warm bg-storefront sm:h-20 sm:w-20">
              {thumbnailContent}
            </div>
          )}

          {/* Informasi Produk */}
          <div className="min-w-0 flex-1 space-y-1.5">
            {/* Judul & Tombol Hapus Sejajar di Kanan Atas */}
            <div className="flex items-start justify-between gap-1">
              {slugProduk && !isUnavailable ? (
                <Link
                  href={`/produk/${slugProduk}`}
                  className={`min-w-0 flex-1 line-clamp-2 pt-0.5 text-sm font-medium leading-snug text-foreground transition-colors hover:text-primary ${focusLinkClasses}`}
                >
                  {namaProduk}
                </Link>
              ) : (
                <p className="min-w-0 flex-1 line-clamp-2 pt-0.5 text-sm font-medium leading-snug text-muted-foreground">
                  {namaProduk}
                </p>
              )}

              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={isUpdating || isDeleting}
                onClick={() => onRequestDelete(item)}
                aria-label={`Hapus ${namaProduk} dari keranjang`}
                className="-mt-2 -mr-2 min-h-11 min-w-11 shrink-0 rounded-lg text-danger hover:bg-danger-tint hover:text-danger focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                <Trash2
                  className="h-4 w-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Button>
            </div>

            {/* Harga Satuan */}
            {!isUnavailable && (
              <p className="text-xs font-medium tabular-nums text-muted-foreground sm:text-sm">
                {formatRupiah(hargaSatuan)}
                <span className="ml-1 font-normal">/ pcs</span>
              </p>
            )}

            {/* Badge Varian & Status Stok Jujur */}
            <div className="flex flex-wrap items-center gap-1.5">
              {item?.pilihanWarna && (
                <span className="inline-flex items-center rounded-full border border-border-warm bg-storefront px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                  Warna: {item.pilihanWarna}
                </span>
              )}

              {produk?.estimasiHariPo ? (
                <span className="inline-flex items-center rounded-full bg-warning-bg px-2.5 py-0.5 text-xs font-medium text-warning-text">
                  PO {produk.estimasiHariPo} hari
                </span>
              ) : null}

              {isUnavailable && (
                <span className="inline-flex items-center gap-1 rounded-full bg-danger-tint px-2.5 py-0.5 text-xs font-medium text-danger">
                  <AlertCircle
                    className="h-3.5 w-3.5 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  Tidak tersedia
                </span>
              )}

              {isOutOfStock && (
                <span className="inline-flex items-center gap-1 rounded-full bg-danger-tint px-2.5 py-0.5 text-xs font-medium text-danger">
                  <AlertCircle
                    className="h-3.5 w-3.5 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  Stok habis
                </span>
              )}

              {isOverStock && (
                <span className="inline-flex items-center gap-1 rounded-full bg-warning-bg px-2.5 py-0.5 text-xs font-medium text-warning-text">
                  <AlertTriangle
                    className="h-3.5 w-3.5 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  Melebihi stok (sisa {stok})
                </span>
              )}

              {isLowStock && (
                <span className="inline-flex items-center gap-1 rounded-full bg-warning-bg px-2.5 py-0.5 text-xs font-medium text-warning-text">
                  <AlertTriangle
                    className="h-3.5 w-3.5 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  Stok terbatas: sisa {stok} pcs
                </span>
              )}
            </div>

            {/* Aturan keras: catatan custom hanya dirender bila produk.bisaCustom === true */}
            {produk?.bisaCustom && item?.catatanCustom && (
              <div className="flex items-start gap-1.5 rounded-lg border border-border-warm bg-storefront px-2.5 py-1.5 text-xs text-muted-foreground">
                <MessageSquareText
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="break-words">
                  Catatan: {item.catatanCustom}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Pesan Kendala Stok & Aksi Cepat Sesuaikan */}
        {stockIssueMessage && (
          <div
            role="alert"
            className={`mt-3 flex flex-col gap-2 rounded-lg px-3 py-2 text-xs sm:flex-row sm:items-center sm:justify-between ${
              isUnavailable || isOutOfStock
                ? "bg-danger-tint text-danger"
                : "bg-warning-bg text-warning-text"
            }`}
          >
            <p className="leading-relaxed">{stockIssueMessage}</p>

            {isOverStock && maxAllowedForItem >= 1 && (
              <Button
                type="button"
                variant="outline"
                disabled={isBusy}
                onClick={() => onUpdateQuantity(item, maxAllowedForItem)}
                className="min-h-11 shrink-0 rounded-lg border-border-control bg-surface px-3 text-xs font-medium text-foreground hover:bg-storefront focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                Sesuaikan ke {maxAllowedForItem} pcs
              </Button>
            )}
          </div>
        )}

        {/* Baris Bawah: Subtotal di Kiri Berseberangan Langsung dengan Stepper di Kanan */}
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-border-warm pt-3">
          <div className="min-w-0">
            <span className="block text-[11px] leading-tight text-muted-foreground sm:text-xs">
              Subtotal item
            </span>
            <span className="block truncate text-sm font-semibold tabular-nums text-primary sm:text-base">
              {isUnavailable ? "—" : formatRupiah(subtotalItem)}
            </span>
          </div>

          <div
            role="group"
            aria-label={`Ubah jumlah ${namaProduk}`}
            className="inline-flex shrink-0 items-center overflow-hidden rounded-lg border border-border-control bg-surface"
          >
            <button
              type="button"
              disabled={!canDecrease}
              onClick={() => onUpdateQuantity(item, targetDecreaseQty)}
              aria-label={
                isOverStock && maxAllowedForItem >= 1
                  ? `Sesuaikan jumlah ${namaProduk} menjadi ${targetDecreaseQty}`
                  : `Kurangi jumlah ${namaProduk}`
              }
              className="flex min-h-11 min-w-11 items-center justify-center text-foreground transition-colors hover:bg-storefront focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus
                className="h-4 w-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </button>

            <span
              aria-live="polite"
              className="flex min-h-11 min-w-9 items-center justify-center border-x border-border-warm px-2 text-sm font-medium tabular-nums text-foreground"
            >
              {isUpdating ? (
                <Loader2
                  className="h-4 w-4 animate-spin text-primary"
                  strokeWidth={1.75}
                  aria-label="Memperbarui jumlah"
                />
              ) : (
                jumlah
              )}
            </span>

            <button
              type="button"
              disabled={!canIncrease}
              onClick={() => onUpdateQuantity(item, jumlah + 1)}
              aria-label={`Tambah jumlah ${namaProduk}`}
              className="flex min-h-11 min-w-11 items-center justify-center text-foreground transition-colors hover:bg-storefront focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
