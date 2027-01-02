"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  CircleX,
  Copy,
  CreditCard,
  MapPin,
  Package,
  PackageCheck,
  ShoppingBag,
  Truck,
  User,
  X,
} from "lucide-react";

import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatAngka, formatRupiah, formatTanggalWaktu } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  CONTROL,
  formatMetodePembayaran,
  hitungTotalItemPesanan,
} from "./orderUtils";

function SalinButton({ nilai, label, disalinKey, aktifKey, onCopy }) {
  const sudahDisalin = aktifKey === disalinKey;

  return (
    <button
      type="button"
      onClick={() => onCopy(nilai, disalinKey)}
      aria-label={sudahDisalin ? `${label} disalin` : `Salin ${label}`}
      title={sudahDisalin ? `${label} disalin` : `Salin ${label}`}
      className={cn(
        CONTROL,
        "inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-admin hover:text-foreground",
      )}
    >
      {sudahDisalin ? (
        <Check
          size={16}
          strokeWidth={2}
          aria-hidden="true"
          className="text-success-text"
        />
      ) : (
        <Copy size={16} strokeWidth={1.75} aria-hidden="true" />
      )}
    </button>
  );
}

export default function OrderDetailDialog({
  open,
  onOpenChange,
  pesanan,
  onKemas,
  onKirim,
  onSelesai,
  onBatalkan,
}) {
  const [disalinKey, setDisalinKey] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function handleOpenChange(nextOpen) {
    if (!nextOpen) {
      if (timerRef.current) clearTimeout(timerRef.current);
      setDisalinKey(null);
    }
    onOpenChange?.(nextOpen);
  }

  async function salinTeks(teks, key) {
    if (!teks || typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }

    try {
      await navigator.clipboard.writeText(String(teks));
      setDisalinKey(key);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setDisalinKey(null), 2000);
    } catch {
      // Abaikan jika izin clipboard diblokir browser
    }
  }

  const totalItem = hitungTotalItemPesanan(pesanan?.detailPesanan);
  const lokasi = [pesanan?.kota, pesanan?.provinsi].filter(Boolean).join(", ");
  const estimasiHari = pesanan?.tarifOngkir?.estimasiHari;
  const punyaPengiriman = Boolean(pesanan?.kurir || pesanan?.nomorResi);

  const jejakWaktu = [
    { label: "Dipesan", nilai: pesanan?.createdAt },
    { label: "Dibayar", nilai: pesanan?.paidAt },
    { label: "Dikirim", nilai: pesanan?.shippedAt },
    { label: "Selesai", nilai: pesanan?.completedAt },
  ].filter((item) => Boolean(item.nilai));

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden border border-border-warm bg-surface p-0 sm:max-w-2xl"
      >
        {pesanan && (
          <>
            {/* Header */}
            <DialogHeader className="shrink-0 flex-row items-start justify-between gap-3 border-b border-border-warm px-5 py-4 text-left">
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle className="text-base font-semibold break-all text-foreground tabular-nums">
                    {pesanan.kodePesanan}
                  </DialogTitle>
                  <StatusBadge status={pesanan.status} />
                </div>
                <DialogDescription className="text-xs text-muted-foreground tabular-nums">
                  Masuk pada {formatTanggalWaktu(pesanan.createdAt)} ·{" "}
                  {formatAngka(totalItem)} item
                </DialogDescription>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <SalinButton
                  nilai={pesanan.kodePesanan}
                  label="kode pesanan"
                  disalinKey="kode"
                  aktifKey={disalinKey}
                  onCopy={salinTeks}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleOpenChange(false)}
                  aria-label="Tutup detail pesanan"
                  className={cn(
                    CONTROL,
                    "size-11 shrink-0 rounded-lg text-muted-foreground hover:bg-admin hover:text-foreground",
                  )}
                >
                  <X aria-hidden="true" strokeWidth={1.75} className="size-5" />
                </Button>
              </div>
            </DialogHeader>

            {/* Isi Scrollable */}
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {/* Info Pembeli & Alamat */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <section
                  aria-label="Informasi penerima"
                  className="space-y-2 rounded-xl border border-border-warm bg-admin/50 p-3.5"
                >
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    <User size={14} strokeWidth={1.75} aria-hidden="true" />
                    Penerima & Pembeli
                  </h3>
                  <div className="space-y-1 text-sm">
                    <p className="font-semibold text-foreground">
                      {pesanan.namaPenerima}
                    </p>
                    {pesanan.noHpPenerima && (
                      <p className="text-xs text-foreground tabular-nums">
                        {pesanan.noHpPenerima}
                      </p>
                    )}
                    {(pesanan.user?.name || pesanan.user?.email) && (
                      <p className="pt-1 text-xs break-all text-muted-foreground">
                        Akun:{" "}
                        {[pesanan.user?.name, pesanan.user?.email]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                  </div>
                </section>

                <section
                  aria-label="Alamat pengiriman"
                  className="space-y-2 rounded-xl border border-border-warm bg-admin/50 p-3.5"
                >
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    <MapPin size={14} strokeWidth={1.75} aria-hidden="true" />
                    Alamat Pengiriman
                  </h3>
                  <div className="space-y-1 text-sm">
                    <p className="text-foreground leading-relaxed break-words">
                      {pesanan.alamatLengkap}
                    </p>
                    {lokasi && (
                      <p className="text-xs font-medium text-muted-foreground">
                        {lokasi}
                      </p>
                    )}
                    {estimasiHari && (
                      <p className="text-xs text-muted-foreground">
                        Estimasi kirim: {estimasiHari}
                      </p>
                    )}
                  </div>
                </section>
              </div>

              {/* Catatan Pembeli */}
              {pesanan.catatanPembeli && (
                <section
                  aria-label="Catatan pembeli"
                  className="rounded-xl border border-border-warm bg-surface p-3.5"
                >
                  <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Catatan Pembeli
                  </h3>
                  <p className="mt-1 text-sm break-words text-foreground">
                    {pesanan.catatanPembeli}
                  </p>
                </section>
              )}

              {/* Informasi Pengiriman (Kurir & Resi) */}
              {punyaPengiriman && (
                <section
                  aria-label="Informasi pengiriman"
                  className="flex items-center justify-between gap-3 rounded-xl border border-border-warm bg-surface p-3.5"
                >
                  <div className="min-w-0 space-y-1">
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      <Truck size={14} strokeWidth={1.75} aria-hidden="true" />
                      Pengiriman
                    </h3>
                    <p className="text-sm font-semibold text-foreground">
                      {pesanan.kurir || "Kurir belum diisi"}
                    </p>
                    {pesanan.nomorResi && (
                      <p className="text-xs break-all text-muted-foreground tabular-nums">
                        No. Resi: {pesanan.nomorResi}
                      </p>
                    )}
                  </div>

                  {pesanan.nomorResi && (
                    <SalinButton
                      nilai={pesanan.nomorResi}
                      label="nomor resi"
                      disalinKey="resi"
                      aktifKey={disalinKey}
                      onCopy={salinTeks}
                    />
                  )}
                </section>
              )}

              {/* Daftar Produk */}
              <section
                aria-label="Daftar produk pesanan"
                className="overflow-hidden rounded-xl border border-border-warm bg-surface"
              >
                <div className="flex items-center justify-between border-b border-border-warm bg-admin px-3.5 py-2.5">
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    <ShoppingBag
                      size={14}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    Daftar Item ({formatAngka(totalItem)})
                  </h3>
                </div>

                <ul className="divide-y divide-border-warm">
                  {(pesanan.detailPesanan ?? []).map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start gap-3 px-3.5 py-3"
                    >
                      {item.gambarUrlSnapshot ? (
                        <img
                          src={item.gambarUrlSnapshot}
                          alt={item.namaProdukSnapshot}
                          loading="lazy"
                          className="size-14 shrink-0 rounded-lg border border-border-warm bg-admin object-cover"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="inline-flex size-14 shrink-0 items-center justify-center rounded-lg border border-border-warm bg-admin text-muted-foreground"
                        >
                          <Package size={20} strokeWidth={1.75} />
                        </span>
                      )}

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-sm font-semibold break-words text-foreground">
                            {item.namaProdukSnapshot}
                          </p>
                          {item.isHandmadeSnapshot && (
                            <span className="inline-flex rounded-full bg-admin px-2 py-0.5 text-[11px] font-medium text-primary">
                              Handmade
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-muted-foreground tabular-nums">
                          {formatAngka(item.jumlah)} ×{" "}
                          {formatRupiah(item.hargaSnapshot)}
                        </p>

                        {item.pilihanWarna && (
                          <p className="text-xs text-muted-foreground">
                            Warna:{" "}
                            <span className="font-medium text-foreground">
                              {item.pilihanWarna}
                            </span>
                          </p>
                        )}

                        {item.catatanCustom && (
                          <p className="text-xs break-words text-muted-foreground">
                            Catatan:{" "}
                            <span className="text-foreground">
                              {item.catatanCustom}
                            </span>
                          </p>
                        )}
                      </div>

                      <p className="shrink-0 text-sm font-semibold text-foreground tabular-nums">
                        {formatRupiah(item.subtotalItem)}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Rincian Pembayaran & Jejak Waktu */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <section
                  aria-label="Pembayaran dan riwayat waktu"
                  className="space-y-2.5 rounded-xl border border-border-warm bg-surface p-3.5"
                >
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    <CreditCard
                      size={14}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    Pembayaran & Waktu
                  </h3>

                  <dl className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-muted-foreground">Metode</dt>
                      <dd className="font-medium text-foreground">
                        {formatMetodePembayaran(pesanan.metodePembayaran)}
                      </dd>
                    </div>

                    {pesanan.midtransTransactionId && (
                      <div className="flex items-start justify-between gap-2">
                        <dt className="shrink-0 text-muted-foreground">
                          ID Transaksi
                        </dt>
                        <dd className="text-right font-mono text-[11px] break-all text-foreground">
                          {pesanan.midtransTransactionId}
                        </dd>
                      </div>
                    )}

                    {jejakWaktu.map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center justify-between gap-2"
                      >
                        <dt className="text-muted-foreground">{item.label}</dt>
                        <dd className="text-right text-foreground tabular-nums">
                          {formatTanggalWaktu(item.nilai)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>

                <section
                  aria-label="Rincian biaya"
                  className="flex flex-col justify-between space-y-2.5 rounded-xl border border-border-warm bg-admin/50 p-3.5"
                >
                  <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Rincian Biaya
                  </h3>

                  <dl className="space-y-1.5 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-muted-foreground">Subtotal</dt>
                      <dd className="font-medium text-foreground tabular-nums">
                        {formatRupiah(pesanan.subtotal)}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-muted-foreground">Ongkos Kirim</dt>
                      <dd className="font-medium text-foreground tabular-nums">
                        {formatRupiah(pesanan.ongkosKirim)}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-border-warm pt-2">
                      <dt className="font-semibold text-foreground">
                        Total Bayar
                      </dt>
                      <dd className="text-base font-semibold text-foreground tabular-nums">
                        {formatRupiah(pesanan.totalBayar)}
                      </dd>
                    </div>
                  </dl>
                </section>
              </div>
            </div>

            {/* Footer Aksi */}
            <DialogFooter className="mx-0 mb-0 shrink-0 flex-row flex-wrap items-center justify-end gap-2 border-t border-border-warm bg-surface px-5 py-3.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                className={cn(
                  CONTROL,
                  "border-border-control bg-surface px-4 text-foreground hover:bg-admin hover:text-foreground",
                )}
              >
                Tutup
              </Button>

              {pesanan.status === "MENUNGGU_PEMBAYARAN" && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onBatalkan?.(pesanan)}
                  className={cn(
                    CONTROL,
                    "border-danger bg-surface px-4 text-danger hover:bg-danger-tint hover:text-danger",
                  )}
                >
                  <CircleX size={16} strokeWidth={1.75} aria-hidden="true" />
                  Batalkan Pesanan
                </Button>
              )}

              {pesanan.status === "LUNAS" && (
                <Button
                  type="button"
                  onClick={() => onKemas?.(pesanan)}
                  className={cn(CONTROL, "px-4")}
                >
                  <Package size={16} strokeWidth={1.75} aria-hidden="true" />
                  Tandai Dikemas
                </Button>
              )}

              {pesanan.status === "DIKEMAS" && (
                <Button
                  type="button"
                  onClick={() => onKirim?.(pesanan)}
                  className={cn(CONTROL, "px-4")}
                >
                  <Truck size={16} strokeWidth={1.75} aria-hidden="true" />
                  Input Resi & Kirim
                </Button>
              )}

              {pesanan.status === "DIKIRIM" && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => onSelesai?.(pesanan)}
                  className={cn(CONTROL, "px-4")}
                >
                  <PackageCheck
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  Tandai Selesai
                </Button>
              )}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
