"use client";

import { useId, useState } from "react";
import { AlertCircle, Loader2, Truck, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  CONTROL,
  DAFTAR_KURIR_POPULER,
  kirimPesanan,
  MAX_KURIR,
  MAX_RESI,
  validasiKirimPesanan,
} from "./orderUtils";

const INPUT_CLASS =
  "h-11 min-h-11 w-full rounded-lg border-border-control bg-surface px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function ambilPesanField(nilai) {
  if (Array.isArray(nilai)) return nilai.filter(Boolean).join(" ");
  return typeof nilai === "string" ? nilai : "";
}

export default function OrderShipDialog({
  open,
  onOpenChange,
  pesanan,
  onSuccess,
}) {
  const idPrefix = useId();
  const kurirId = `${idPrefix}-kurir`;
  const kurirErrorId = `${idPrefix}-kurir-error`;
  const resiId = `${idPrefix}-resi`;
  const resiErrorId = `${idPrefix}-resi-error`;

  const [kurir, setKurir] = useState("");
  const [nomorResi, setNomorResi] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Reset isi form setiap kali dialog dibuka untuk pesanan tertentu
  const syncKey = open && pesanan ? pesanan.id : null;
  const [prevSyncKey, setPrevSyncKey] = useState(syncKey);
  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    if (syncKey) {
      setKurir(pesanan?.kurir ?? "");
      setNomorResi(pesanan?.nomorResi ?? "");
      setErrors({});
      setServerError("");
    }
  }

  function handleOpenChange(nextOpen) {
    if (submitting) return;
    onOpenChange?.(nextOpen);
  }

  function handleKurirChange(nilai) {
    setKurir(nilai);
    if (errors.kurir) {
      setErrors((prev) => ({ ...prev, kurir: undefined }));
    }
    if (serverError) setServerError("");
  }

  function handleResiChange(nilai) {
    setNomorResi(nilai);
    if (errors.nomorResi) {
      setErrors((prev) => ({ ...prev, nomorResi: undefined }));
    }
    if (serverError) setServerError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!pesanan || submitting) return;

    const {
      errors: validasiErrors,
      cleanKurir,
      cleanResi,
    } = validasiKirimPesanan({ kurir, nomorResi });

    if (Object.keys(validasiErrors).length > 0) {
      setErrors(validasiErrors);
      setServerError("");
      return;
    }

    setErrors({});
    setServerError("");
    setSubmitting(true);

    try {
      const hasil = await kirimPesanan(`/api/pesanan/${pesanan.id}`, "PATCH", {
        status: "DIKIRIM",
        kurir: cleanKurir,
        nomorResi: cleanResi,
      });

      onSuccess?.({
        pesanan,
        kurir: cleanKurir,
        nomorResi: cleanResi,
        hasil,
      });
    } catch (err) {
      const fieldErrors = {};
      if (err?.details && typeof err.details === "object") {
        const pesanKurir = ambilPesanField(err.details.kurir);
        const pesanResi = ambilPesanField(err.details.nomorResi);
        if (pesanKurir) fieldErrors.kurir = pesanKurir;
        if (pesanResi) fieldErrors.nomorResi = pesanResi;
      }

      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors);
      }
      setServerError(
        err?.summary || err?.message || "Gagal memperbarui status pengiriman.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const lokasi = [pesanan?.kota, pesanan?.provinsi].filter(Boolean).join(", ");
  const kurirAktif = kurir.trim().toLowerCase();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden border border-border-warm bg-surface p-0 sm:max-w-lg"
      >
        {pesanan && (
          <>
            <DialogHeader className="shrink-0 flex-row items-start justify-between gap-3 border-b border-border-warm px-5 py-4 text-left">
              <div className="min-w-0 space-y-1">
                <DialogTitle className="text-base font-semibold text-foreground">
                  Input Resi & Kirim Pesanan
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Masukkan nama kurir dan nomor resi agar pembeli dapat melacak
                  pengiriman.
                </DialogDescription>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={submitting}
                onClick={() => handleOpenChange(false)}
                aria-label="Tutup modal kirim pesanan"
                className={cn(
                  CONTROL,
                  "size-11 shrink-0 rounded-lg text-muted-foreground hover:bg-admin hover:text-foreground",
                )}
              >
                <X aria-hidden="true" strokeWidth={1.75} className="size-5" />
              </Button>
            </DialogHeader>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
                {/* Ringkasan Penerima agar tidak salah input resi */}
                <div className="rounded-xl border border-border-warm bg-admin/50 p-3.5 text-sm">
                  <p className="font-semibold text-foreground tabular-nums">
                    {pesanan.kodePesanan}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {pesanan.namaPenerima}
                    {lokasi ? ` · ${lokasi}` : ""}
                  </p>
                </div>

                {serverError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-danger bg-danger-tint px-3.5 py-3 text-xs text-danger"
                  >
                    <AlertCircle
                      size={16}
                      strokeWidth={1.75}
                      aria-hidden="true"
                      className="mt-0.5 shrink-0"
                    />
                    <p className="leading-relaxed">{serverError}</p>
                  </div>
                )}

                {/* Field Kurir + Chip Kurir Populer */}
                <div className="space-y-2">
                  <label
                    htmlFor={kurirId}
                    className="block text-sm font-medium text-foreground"
                  >
                    Nama Kurir <span className="text-danger">*</span>
                  </label>

                  <Input
                    id={kurirId}
                    type="text"
                    value={kurir}
                    maxLength={MAX_KURIR}
                    disabled={submitting}
                    placeholder="Contoh: JNE, J&T Express, SiCepat"
                    aria-invalid={Boolean(errors.kurir)}
                    aria-describedby={errors.kurir ? kurirErrorId : undefined}
                    onChange={(event) => handleKurirChange(event.target.value)}
                    className={cn(
                      INPUT_CLASS,
                      errors.kurir && "border-danger",
                    )}
                  />

                  {errors.kurir && (
                    <p
                      id={kurirErrorId}
                      role="alert"
                      className="text-xs text-danger"
                    >
                      {errors.kurir}
                    </p>
                  )}

                  <div
                    role="group"
                    aria-label="Pilihan cepat kurir populer"
                    className="flex flex-wrap gap-1.5 pt-1"
                  >
                    {DAFTAR_KURIR_POPULER.map((nama) => {
                      const dipilih = kurirAktif === nama.toLowerCase();
                      return (
                        <button
                          key={nama}
                          type="button"
                          disabled={submitting}
                          aria-pressed={dipilih}
                          onClick={() => handleKurirChange(nama)}
                          className={cn(
                            CONTROL,
                            "inline-flex items-center rounded-full border px-3 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45",
                            dipilih
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border-control bg-surface text-foreground hover:border-primary hover:text-primary",
                          )}
                        >
                          {nama}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Field Nomor Resi */}
                <div className="space-y-1.5">
                  <label
                    htmlFor={resiId}
                    className="block text-sm font-medium text-foreground"
                  >
                    Nomor Resi <span className="text-danger">*</span>
                  </label>

                  <Input
                    id={resiId}
                    type="text"
                    value={nomorResi}
                    maxLength={MAX_RESI}
                    disabled={submitting}
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="Masukkan nomor resi pengiriman"
                    aria-invalid={Boolean(errors.nomorResi)}
                    aria-describedby={
                      errors.nomorResi ? resiErrorId : undefined
                    }
                    onChange={(event) => handleResiChange(event.target.value)}
                    className={cn(
                      INPUT_CLASS,
                      "font-mono tabular-nums",
                      errors.nomorResi && "border-danger",
                    )}
                  />

                  {errors.nomorResi && (
                    <p
                      id={resiErrorId}
                      role="alert"
                      className="text-xs text-danger"
                    >
                      {errors.nomorResi}
                    </p>
                  )}
                </div>
              </div>

              <DialogFooter className="mx-0 mb-0 shrink-0 flex-row items-center justify-end gap-2 border-t border-border-warm bg-surface px-5 py-3.5">
                <Button
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => handleOpenChange(false)}
                  className={cn(
                    CONTROL,
                    "border-border-control bg-surface px-4 text-foreground hover:bg-admin hover:text-foreground",
                  )}
                >
                  Batal
                </Button>

                <Button
                  type="submit"
                  disabled={submitting}
                  className={cn(CONTROL, "px-4")}
                >
                  {submitting ? (
                    <>
                      <Loader2
                        size={16}
                        strokeWidth={1.75}
                        aria-hidden="true"
                        className="animate-spin"
                      />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Truck size={16} strokeWidth={1.75} aria-hidden="true" />
                      Kirim Pesanan
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}