"use client";

import { useEffect, useId, useState } from "react";
import { RotateCcw, SlidersHorizontal, X } from "lucide-react";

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
  DEFAULT_STATUS_FILTER,
  hitungFilterKategoriAktif,
  jumlahStatusKategori,
  STATUS_FILTER_OPTIONS,
} from "./categoryUtils";

const FOCUS_WITHIN_RING =
  "focus-within:outline-solid focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring";

function CategoryFilterFields({ idPrefix, draft, onSelect, summary }) {
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-sm font-semibold text-foreground">
        Status Kategori
      </legend>
      <div className="space-y-1">
        {STATUS_FILTER_OPTIONS.map((opsi) => {
          const dipilih = draft === opsi.value;
          const inputId = `${idPrefix}-status-${opsi.value}`;
          const jumlah = jumlahStatusKategori(summary, opsi.value);

          return (
            <label
              key={opsi.value}
              htmlFor={inputId}
              className={cn(
                "flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 transition-colors",
                FOCUS_WITHIN_RING,
                dipilih
                  ? "bg-admin text-primary"
                  : "text-foreground hover:bg-admin",
              )}
            >
              <span className="flex min-w-0 items-center gap-3">
                <input
                  id={inputId}
                  type="radio"
                  name={`${idPrefix}-status`}
                  value={opsi.value}
                  checked={dipilih}
                  onChange={() => onSelect(opsi.value)}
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
                <span className="min-w-0">
                  <span
                    className={cn(
                      "block text-sm",
                      dipilih ? "font-semibold" : "font-medium",
                    )}
                  >
                    {opsi.label}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {opsi.desc}
                  </span>
                </span>
              </span>

              <span
                className={cn(
                  "shrink-0 text-xs font-medium tabular-nums",
                  dipilih ? "text-primary" : "text-muted-foreground",
                )}
              >
                ({formatAngka(jumlah)})
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export default function CategoryFilterSheet({
  status = DEFAULT_STATUS_FILTER,
  cari = "",
  summary = null,
  disabled = false,
  onApply,
  className,
}) {
  const idPrefix = useId();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [draft, setDraft] = useState(status);

  const jumlahAktif = hitungFilterKategoriAktif(status);
  const aktif = jumlahAktif > 0;
  const bisaReset = draft !== DEFAULT_STATUS_FILTER;
  const previewCount = jumlahStatusKategori(summary, draft);
  const labelTerapkan = cari
    ? "Terapkan Filter"
    : `Tampilkan ${formatAngka(previewCount)} kategori`;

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

  function handleMobileOpenChange(nextOpen) {
    if (nextOpen) {
      setDraft(status);
    }
    setMobileOpen(nextOpen);
  }

  function handleDesktopOpenChange(nextOpen) {
    if (nextOpen) {
      setDraft(status);
    }
    setDesktopOpen(nextOpen);
  }

  function terapkan() {
    setMobileOpen(false);
    setDesktopOpen(false);
    if (draft !== status) {
      onApply(draft);
    }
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
      onClick={() => setDraft(DEFAULT_STATUS_FILTER)}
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
                  aktif ? `Filter (${jumlahAktif} aktif)` : "Filter kategori"
                }
                aria-label={
                  aktif
                    ? `Buka filter kategori, ${jumlahAktif} filter aktif`
                    : "Buka filter kategori"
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
                  Filter Kategori
                </SheetTitle>
                <SheetDescription className="text-xs text-muted-foreground">
                  Saring kategori berdasarkan ketersediaan produk di dalamnya.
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

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3.5">
              <CategoryFilterFields
                idPrefix={`${idPrefix}-mobile`}
                draft={draft}
                onSelect={setDraft}
                summary={summary}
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
                {labelTerapkan}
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
          title={aktif ? `Filter (${jumlahAktif} aktif)` : "Filter kategori"}
          aria-label={
            aktif
              ? `Buka filter kategori, ${jumlahAktif} filter aktif`
              : "Buka filter kategori"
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
            className="flex max-h-[85dvh] flex-col gap-0 overflow-hidden border border-border-warm bg-surface p-0 sm:max-w-md"
          >
            <DialogHeader className="shrink-0 flex-row items-start justify-between gap-3 border-b border-border-warm px-5 py-4 text-left">
              <div className="min-w-0 space-y-1">
                <DialogTitle className="text-base font-semibold text-foreground">
                  Filter Kategori
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Saring kategori berdasarkan ketersediaan produk di dalamnya.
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

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              <CategoryFilterFields
                idPrefix={`${idPrefix}-desktop`}
                draft={draft}
                onSelect={setDraft}
                summary={summary}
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
                {labelTerapkan}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
