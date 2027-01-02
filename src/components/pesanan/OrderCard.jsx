"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Copy, MessageCircle, Package, Truck } from "lucide-react";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import OrderProgressStepper from "./OrderProgressStepper";
import {
  buildWaHelpUrl,
  formatRupiah,
  formatTanggalPesanan,
} from "./pesananUtils";

const TRACKABLE_STATUSES = new Set(["LUNAS", "DIKEMAS", "DIKIRIM", "SELESAI"]);

export default function OrderCard({
  order,
  onPayClick,
  onConfirmReceiveClick,
  isPaying = false,
}) {
  const [copied, setCopied] = useState(false);

  const items = Array.isArray(order.detailPesanan) ? order.detailPesanan : [];
  const totalQty = items.reduce((sum, item) => sum + (item.jumlah || 1), 0);
  const showStepper = TRACKABLE_STATUSES.has(order.status);
  const showShippingBox =
    (order.status === "DIKIRIM" || order.status === "SELESAI") &&
    Boolean(order.kurir || order.nomorResi);

  async function handleCopyResi() {
    if (!order.nomorResi) return;
    try {
      await navigator.clipboard.writeText(order.nomorResi);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Card
      aria-label={`Pesanan ${order.kodePesanan}`}
      className="gap-4 rounded-xl border border-border-warm bg-surface p-4 ring-0 sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground tabular-nums">
            {order.kodePesanan}
          </p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {formatTanggalPesanan(order.createdAt)}
          </p>
        </div>
        <StatusBadge status={order.status} className="shrink-0" />
      </div>

      {showStepper && <OrderProgressStepper status={order.status} />}

      {showShippingBox && (
        <div className="flex flex-col gap-2 rounded-lg border border-border-warm bg-storefront p-3">
          {order.kurir && (
            <div className="flex items-center gap-2 text-xs font-medium text-foreground">
              <Truck
                className="size-4 shrink-0 text-secondary"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>
                {order.status === "SELESAI"
                  ? `Dikirim via ${order.kurir}`
                  : `Paket sedang dikirim via ${order.kurir}`}
              </span>
            </div>
          )}

          {order.nomorResi && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground tabular-nums">
                No. Resi:{" "}
                <strong className="font-semibold text-foreground">
                  {order.nomorResi}
                </strong>
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={handleCopyResi}
                className="min-h-11 min-w-11 shrink-0 border-border-control bg-surface px-3 text-xs font-medium"
              >
                {copied ? (
                  <>
                    <Check className="size-4 text-secondary" strokeWidth={2} />
                    <span className="text-secondary">Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy
                      className="size-4 text-muted-foreground"
                      strokeWidth={1.75}
                    />
                    <span>Salin Resi</span>
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3 border-t border-border-warm pt-3">
        {items.map((item) => {
          const canShowCustom =
            item.isHandmadeSnapshot !== false && Boolean(item.catatanCustom);
          const metaParts = [
            item.pilihanWarna ? item.pilihanWarna : null,
            canShowCustom ? `Custom: ${item.catatanCustom}` : null,
          ].filter(Boolean);

          return (
            <div key={item.id} className="flex items-center gap-3">
              {item.gambarUrlSnapshot ? (
                <Image
                  src={item.gambarUrlSnapshot}
                  alt={item.namaProdukSnapshot}
                  width={56}
                  height={56}
                  className="size-14 shrink-0 rounded-lg border border-border-warm object-cover"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex size-14 shrink-0 items-center justify-center rounded-lg border border-border-warm bg-storefront text-muted-foreground"
                >
                  <Package className="size-5" strokeWidth={1.75} />
                </div>
              )}

              <div className="min-w-0 flex-1 space-y-0.5">
                <h2 className="truncate text-sm font-medium text-foreground">
                  {item.namaProdukSnapshot}
                </h2>
                {metaParts.length > 0 && (
                  <p className="truncate text-xs text-muted-foreground">
                    {metaParts.join(" · ")}
                  </p>
                )}
                <p className="text-xs text-muted-foreground tabular-nums">
                  {item.jumlah} × {formatRupiah(item.hargaSnapshot)}
                </p>
              </div>
            </div>
          );
        })}

        <div className="space-y-1 border-t border-border-warm/60 pt-2.5 text-xs">
          <div className="flex items-center justify-between text-muted-foreground tabular-nums">
            <span>Subtotal ({totalQty} barang)</span>
            <span>{formatRupiah(order.subtotal)}</span>
          </div>
          <div className="flex items-center justify-between text-muted-foreground tabular-nums">
            <span>Ongkos Kirim</span>
            <span>{formatRupiah(order.ongkosKirim)}</span>
          </div>
          <div className="flex items-center justify-between pt-1 text-sm">
            <span className="font-medium text-foreground">Total Bayar</span>
            <span className="font-semibold text-foreground tabular-nums">
              {formatRupiah(order.totalBayar)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:justify-end">
        {order.status === "MENUNGGU_PEMBAYARAN" && (
          <Button
            type="button"
            disabled={isPaying}
            onClick={() => onPayClick?.(order)}
            className="min-h-11 min-w-11 flex-1 px-4 text-sm font-medium sm:flex-initial"
          >
            {isPaying ? "Membuka Pembayaran..." : "Lanjutkan Pembayaran"}
          </Button>
        )}

        {order.status === "DIKIRIM" && (
          <Button
            type="button"
            onClick={() => onConfirmReceiveClick?.(order)}
            className="min-h-11 min-w-11 flex-1 px-4 text-sm font-medium sm:flex-initial"
          >
            Pesanan Diterima
          </Button>
        )}

        <Button
          render={
            <a
              href={buildWaHelpUrl(order.kodePesanan)}
              target="_blank"
              rel="noopener noreferrer"
            />
          }
          nativeButton={false}
          variant="outline"
          className="min-h-11 min-w-11 shrink-0 border-border-control bg-surface px-4 text-sm font-medium text-foreground"
        >
          <MessageCircle className="size-4" strokeWidth={1.75} />
          <span>Bantuan via WA</span>
        </Button>
      </div>
    </Card>
  );
}
