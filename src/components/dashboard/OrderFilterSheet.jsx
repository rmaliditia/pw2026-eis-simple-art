"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { Check, RotateCcw, SlidersHorizontal, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { formatAngka } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  CONTROL,
  FILTER_PESANAN_KOSONG,
  hitungFilterPesananAktif,
  hitungPesananCocok,
  OPSI_PERIODE_PESANAN,
  OPSI_STATUS_PESANAN,
} from "./orderUtils";

const FOCUS_WITHIN_RING =
  "focus-within:outline-solid focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring";

function ambilDraft(filter) {
  return {
    status: filter?.status ?? "",
    periode: filter?.periode ?? "",
  };
}

function FilterChip({ label, aktif, disabled = false, onClick }) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={aktif}
      onClick={onClick}
      className={cn(
        CONTROL,
        "inline-flex items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45",
        aktif
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border-control bg-surface text-foreground hover:border-primary hover:text-primary",
      )}
    >
      {aktif && (
        <Check
          aria-hidden="true"
          strokeWidth={1.75}
          className="size-3.5 shrink-0"
        />
      )}
      <span>{label}</span>
    </button>
  );
}

function OrderFilterFields({
  idPrefix,
  draft,
  setDraft,
  indexPesanan,
  jumlahPerStatus,
}) {
  return (
    <>
      {/* 1. Status Pesanan */}
      <fieldset className="space-y-1.5">
        <legend className="text-sm font-semibold text-foreground">
          Status Pesanan
        </legend>
        <div className="space-y-0.5">
          <label
            htmlFor={`${idPrefix}-status-semua`}
            className={cn(
              "flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors",
              FOCUS_WITHIN_RING,
              !draft.status
                ? "bg-admin font-semibold text-primary"
                : "text-foreground hover:bg-admin",
            )}
          >
            <span className="flex min-w-0 items-center gap-2">
              <input
                id={`${idPrefix}-status-semua`}
                type="radio"
                name={`${idPrefix}-status`}
                checked={!draft.status}
                onChange={() => setDraft((prev) => ({ ...prev, status: "" }))}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                  !draft.status
                    ? "border-primary bg-primary"
                    : "border-border-control bg-surface",
                )}
              >
                {!draft.status && (
                  <span className="size-1.5 rounded-full bg-primary-foreground" />
                )}
              </span>
              <span className="truncate">Semua Status</span>
            </span>
            {Array.isArray(indexPesanan) && (
              <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                ({formatAngka(indexPesanan.length)})
              </span>
            )}
          </label>

          {OPSI_STATUS_PESANAN.map((opsi) => {
            const dipilih = draft.status === opsi.value;
            const jumlah =
              jumlahPerStatus instanceof Map
                ? (jumlahPerStatus.get(opsi.value) ?? 0)
                : null;

            return (
              <label
                key={opsi.value}
                htmlFor={`${idPrefix}-status-${opsi.value}`}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors",
                  FOCUS_WITHIN_RING,
                  dipilih
                    ? "bg-admin font-semibold text-primary"
                    : "text-foreground hover:bg-admin",
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <input
                    id={`${idPrefix}-status-${opsi.value}`}
                    type="radio"
                    name={`${idPrefix}-status`}
                    checked={dipilih}
                    onChange={() =>
                      setDraft((prev) => ({ ...prev, status: opsi.value }))
                    }
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                      dipilih
                        ? "border-primary bg-primary"
                        : "border-border-control bg-surface",
                    )}
                  >
                    {dipilih && (
                      <span className="size-1.5 rounded-full bg-primary-foreground" />
                    )}
                  </span>
                  <span className="truncate">{opsi.label}</span>
                </span>
                {typeof jumlah === "number" && (
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                    ({formatAngka(jumlah)})
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* 2. Periode Waktu */}
      <fieldset className="space-y-2 border-t border-border-warm pt-3.5">
        <legend className="text-sm font-semibold text-foreground">
          Periode Pesanan
        </legend>
        <div className="flex flex-wrap gap-2">
          {OPSI_PERIODE_PESANAN.map((opsi) => (
            <FilterChip
              key={opsi.value || "semua"}
              label={opsi.label}
              aktif={draft.periode === opsi.value}
              onClick={() =>
                setDraft((prev) => ({ ...prev, periode: opsi.value }))
              }
            />
          ))}
        </div>
      </fieldset>
    </>
  );
}

export default function OrderFilterSheet({
  filter,
  indexPesanan = null,
  totalPesanan = 0,
  disabled = false,
  onApply,
  className,
}) {
  const idPrefix = useId();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [draft, setDraft] = useState(() => ambilDraft(filter));

  const jumlahAktif = hitungFilterPesananAktif(filter);
  const aktif = jumlahAktif > 0;
  const bisaReset = hitungFilterPesananAktif(draft) > 0;

  // Tutup panel jika viewport berpindah melewati breakpoint desktop/mobile
  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");

    function handleMediaChange(event) {
      if (event.matches) {
        setMobileOpen(false);
      } else {
        setDesktopOpen(false);
      }
    }

    media.addEventListener("change", handleMediaChange);
    return () => media.removeEventListener("change", handleMediaChange);
  }, []);

  const jumlahPerStatus = useMemo(() => {
    if (!Array.isArray(indexPesanan)) return null;
    const peta = new Map();
    for (const item of indexPesanan) {
      if (item.status) {
        peta.set(item.status, (peta.get(item.status) ?? 0) + 1);
      }
    }
    return peta;
  }, [indexPesanan]);

  const previewCount = useMemo(() => {
    const cocok = hitungPesananCocok(indexPesanan, draft);
    return cocok !== null ? cocok : totalPesanan;
  }, [indexPesanan, draft, totalPesanan]);

  function handleMobileOpenChange(nextOpen) {
    if (nextOpen) {
      setDraft(ambilDraft(filter));
    }
    setMobileOpen(nextOpen);
  }

  function handleDesktopOpenChange(nextOpen) {
    if (nextOpen) {
      setDraft(ambilDraft(filter));
    }
    setDesktopOpen(nextOpen);
  }

  function terapkan() {
    setMobileOpen(false);
    setDesktopOpen(false);
    onApply?.({
      status: draft.status,
      periode: draft.periode,
    });
  }

  const triggerClass = cn(
    CONTROL,
    "relative shrink-0 gap-2 rounded-lg transition-colors",
    aktif
      ? "border-primary bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary"
      : "border-border-control bg-surface text-foreground hover:bg-admin hover:text-foreground",
    className,
  );

  const badgeAktif = aktif && (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -top-1.5 -right-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none font-semibold text-primary-foreground tabular-nums ring-2 ring-surface"
    >
      {jumlahAktif}
    </span>
  );

  const tombolReset = (
    <Button
      type="button"
      variant="ghost"
      disabled={!bisaReset}
      onClick={() => setDraft({ ...FILTER_PESANAN_KOSONG })}
      className={cn(
        CONTROL,
        "rounded-lg px-2.5 text-xs font-semibold text-primary hover:bg-admin hover:text-primary-hover disabled:opacity-40",
      )}
    >
      <RotateCcw
        aria-hidden="true"
        strokeWidth={1.75}
        className="size-3.5 shrink-0"
      />
      <span>Reset</span>
    </Button>
  );

  const sharedFieldProps = {
    draft,
    setDraft,
    indexPesanan,
    jumlahPerStatus,
  };

  return (
    <>
      {/* Mobile (< 768px): Bottom Sheet */}
      <div className="md:hidden">
        <Sheet open={mobileOpen} onOpenChange={handleMobileOpenChange}>
          <SheetTrigger
            render={
              <Button
                type="button"
                variant="outline"
                disabled={disabled}
                title={
                  aktif ? `Filter (${jumlahAktif} aktif)` : "Filter pesanan"
                }
                aria-label={
                  aktif
                    ? `Buka filter pesanan, ${jumlahAktif} filter aktif`
                    : "Buka filter pesanan"
                }
                className={cn(triggerClass, "px-0")}
              />
            }
          >
            <SlidersHorizontal
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-4 shrink-0"
            />
            {badgeAktif}
          </SheetTrigger>

          <SheetContent
            side="bottom"
            showCloseButton={false}
            className="flex max-h-[85dvh] flex-col gap-0 rounded-t-2xl border-t border-border-warm bg-surface p-0 shadow-sheet"
          >
            <div
              aria-hidden="true"
              className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-border-warm"
            />

            <SheetHeader className="shrink-0 flex-row items-start justify-between gap-3 border-b border-border-warm px-4 pt-3 pb-3 text-left">
              <div className="min-w-0">
                <SheetTitle className="text-base font-semibold text-foreground">
                  Filter Pesanan
                </SheetTitle>
                <SheetDescription className="text-xs text-muted-foreground">
                  Saring daftar pesanan berdasarkan status dan periode waktu.
                </SheetDescription>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {tombolReset}

                <SheetClose
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Tutup panel filter"
                      className={cn(
                        CONTROL,
                        "size-11 rounded-lg text-muted-foreground hover:bg-admin hover:text-foreground",
                      )}
                    />
                  }
                >
                  <X aria-hidden="true" strokeWidth={1.75} className="size-5" />
                </SheetClose>
              </div>
            </SheetHeader>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-3.5">
              <OrderFilterFields
                idPrefix={`${idPrefix}-mobile`}
                {...sharedFieldProps}
              />
            </div>

            <SheetFooter className="shrink-0 border-t border-border-warm bg-surface px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              <Button
                type="button"
                onClick={terapkan}
                className={cn(
                  CONTROL,
                  "min-h-12 w-full rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover",
                )}
              >
                Tampilkan {formatAngka(previewCount)} pesanan
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop (>= 768px): Modal Dialog */}
      <div className="hidden md:block">
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          onClick={() => handleDesktopOpenChange(true)}
          aria-haspopup="dialog"
          aria-expanded={desktopOpen}
          title={aktif ? `Filter (${jumlahAktif} aktif)` : "Filter pesanan"}
          aria-label={
            aktif
              ? `Buka filter pesanan, ${jumlahAktif} filter aktif`
              : "Buka filter pesanan"
          }
          className={cn(triggerClass, "px-3.5")}
        >
          <SlidersHorizontal
            aria-hidden="true"
            strokeWidth={1.75}
            className="size-4 shrink-0"
          />
          <span className="text-sm font-medium">Filter</span>
          {badgeAktif}
        </Button>

        <Dialog open={desktopOpen} onOpenChange={handleDesktopOpenChange}>
          <DialogContent
            showCloseButton={false}
            className="flex max-h-[85dvh] flex-col gap-0 overflow-hidden border border-border-warm bg-surface p-0 sm:max-w-lg"
          >
            <DialogHeader className="shrink-0 flex-row items-start justify-between gap-3 border-b border-border-warm px-5 py-4 text-left">
              <div className="min-w-0 space-y-1">
                <DialogTitle className="text-base font-semibold text-foreground">
                  Filter Pesanan
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Saring daftar pesanan berdasarkan status dan periode waktu.
                </DialogDescription>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {tombolReset}

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setDesktopOpen(false)}
                  aria-label="Tutup modal filter"
                  className={cn(
                    CONTROL,
                    "size-11 rounded-lg text-muted-foreground hover:bg-admin hover:text-foreground",
                  )}
                >
                  <X aria-hidden="true" strokeWidth={1.75} className="size-5" />
                </Button>
              </div>
            </DialogHeader>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
              <OrderFilterFields
                idPrefix={`${idPrefix}-desktop`}
                {...sharedFieldProps}
              />
            </div>

            <DialogFooter className="mx-0 mb-0 shrink-0 flex-row border-t border-border-warm bg-surface px-5 py-3.5">
              <Button
                type="button"
                onClick={terapkan}
                className={cn(
                  CONTROL,
                  "min-h-12 w-full rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover",
                )}
              >
                Tampilkan {formatAngka(previewCount)} pesanan
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
