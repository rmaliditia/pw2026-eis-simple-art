"use client";

import { Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRupiah } from "@/lib/format";

export default function PaymentSummaryCard({
  subtotal,
  selectedProvinsiName,
  ongkirData,
  isLoadingOngkir,
  ongkirError,
  isSubmitting,
  onSubmit,
  onRetryOngkir,
}) {
  const ongkosKirim = ongkirData?.tarifFlat ?? 0;
  const hasOngkir = Boolean(ongkirData) && !isLoadingOngkir && !ongkirError;
  const totalBayar = subtotal + (hasOngkir ? ongkosKirim : 0);

  return (
    <Card className="rounded-xl border border-border-warm bg-surface py-0 ring-0">
      <CardHeader className="px-5 pt-5 pb-0">
        <CardTitle className="text-base font-semibold text-foreground">
          Rincian Pembayaran
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4 p-5">
        <div className="space-y-2.5 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">Subtotal Produk</span>
            <span className="font-semibold tabular-nums text-foreground">
              {formatRupiah(subtotal)}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">
                Ongkos Kirim
                {selectedProvinsiName ? ` (${selectedProvinsiName})` : ""}
              </span>
              {isLoadingOngkir ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  Menghitung...
                </span>
              ) : hasOngkir ? (
                <span className="font-semibold tabular-nums text-foreground">
                  {formatRupiah(ongkosKirim)}
                </span>
              ) : (
                <span className="text-xs text-muted-foreground">
                  Pilih provinsi
                </span>
              )}
            </div>

            {ongkirError && (
              <div
                role="alert"
                className="flex flex-wrap items-center gap-2 text-xs text-danger"
              >
                <span>{ongkirError}</span>
                {onRetryOngkir && (
                  <button
                    type="button"
                    onClick={onRetryOngkir}
                    className="inline-flex min-h-11 items-center rounded-md px-1 font-medium underline hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                  >
                    Coba lagi
                  </button>
                )}
              </div>
            )}

            {hasOngkir && ongkirData?.estimasiHari && (
              <p className="text-xs font-medium text-secondary">
                Estimasi tiba: {ongkirData.estimasiHari}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-baseline justify-between gap-2 border-t border-border-warm pt-3.5">
          <span className="text-base font-semibold text-foreground">
            Total Bayar
          </span>
          <span className="text-xl font-bold tabular-nums text-primary">
            {formatRupiah(totalBayar)}
          </span>
        </div>

        <div className="flex items-start gap-2 text-xs text-muted-foreground">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-secondary"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <p className="leading-relaxed">
            Pembayaran aman &amp; otomatis terverifikasi melalui Midtrans.
          </p>
        </div>

        {/* Tombol CTA Desktop */}
        <div className="hidden pt-1 lg:block">
          <Button
            type="button"
            disabled={isSubmitting || isLoadingOngkir}
            onClick={onSubmit}
            className="min-h-12 w-full rounded-lg bg-primary text-base font-semibold text-primary-foreground hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            {isSubmitting ? (
              <>
                <Loader2
                  className="mr-2 h-4 w-4 animate-spin"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                Memproses pembayaran...
              </>
            ) : (
              "Bayar Sekarang"
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
