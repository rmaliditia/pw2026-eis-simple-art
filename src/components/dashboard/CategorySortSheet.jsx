"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpDown, Check, RotateCcw, X } from "lucide-react";

import { Button } from "@/components/ui/button";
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
import { cn } from "@/lib/utils";
import {
  CONTROL,
  DEFAULT_SORT,
  labelUrutanKategori,
  SORT_OPTIONS,
} from "./categoryUtils";

const FOCUS_WITHIN_RING =
  "focus-within:outline-solid focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring";

export default function CategorySortSheet({
  sort = DEFAULT_SORT,
  disabled = false,
  onApply,
  className,
}) {
  const idPrefix = useId();
  const desktopMenuId = `${idPrefix}-desktop-menu`;
  const desktopContainerRef = useRef(null);
  const desktopTriggerRef = useRef(null);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [draft, setDraft] = useState(sort);

  const aktif = sort !== DEFAULT_SORT;
  const bisaResetMobile = draft !== DEFAULT_SORT;
  const labelAktif = labelUrutanKategori(sort);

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

  // Tutup floating menu desktop saat klik di luar atau tekan Escape
  useEffect(() => {
    if (!desktopOpen) return;

    function handlePointerDown(event) {
      if (!desktopContainerRef.current?.contains(event.target)) {
        setDesktopOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setDesktopOpen(false);
        desktopTriggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [desktopOpen]);

  function handleMobileOpenChange(nextOpen) {
    if (nextOpen) {
      setDraft(sort);
    }
    setMobileOpen(nextOpen);
  }

  function terapkanMobile() {
    setMobileOpen(false);
    if (draft !== sort) {
      onApply(draft);
    }
  }

  function pilihLangsungDesktop(nilaiBaru) {
    setDesktopOpen(false);
    if (nilaiBaru !== sort) {
      onApply(nilaiBaru);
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
      className="pointer-events-none absolute -top-1.5 -right-1.5 inline-flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-surface"
    >
      <Check strokeWidth={1.75} className="size-2.5" />
    </span>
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
                title={`Urutkan: ${labelAktif}`}
                aria-label={`Urutkan kategori, saat ini ${labelAktif}`}
                className={cn(triggerClass, "px-0")}
              />
            }
          >
            <ArrowUpDown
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
                  Urutkan Kategori
                </SheetTitle>
                <SheetDescription className="text-xs text-muted-foreground">
                  Pilih urutan daftar kategori yang ditampilkan.
                </SheetDescription>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  disabled={!bisaResetMobile}
                  onClick={() => setDraft(DEFAULT_SORT)}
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

                <SheetClose
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Tutup panel urutkan"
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

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
              <fieldset className="space-y-1">
                <legend className="sr-only">Pilihan urutan kategori</legend>
                {SORT_OPTIONS.map((opsi) => {
                  const dipilih = draft === opsi.value;
                  const inputId = `${idPrefix}-mobile-${opsi.value}`;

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
                          name={`${idPrefix}-sort-mobile`}
                          value={opsi.value}
                          checked={dipilih}
                          onChange={() => setDraft(opsi.value)}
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

                      {dipilih && (
                        <Check
                          aria-hidden="true"
                          strokeWidth={1.75}
                          className="size-4 shrink-0 text-primary"
                        />
                      )}
                    </label>
                  );
                })}
              </fieldset>
            </div>

            <SheetFooter className="shrink-0 border-t border-border-warm bg-surface px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              <Button
                type="button"
                onClick={terapkanMobile}
                className={cn(
                  CONTROL,
                  "min-h-12 w-full rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover",
                )}
              >
                Terapkan Urutan
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop (>= 768px): Floating Menu Popover */}
      <div ref={desktopContainerRef} className="relative hidden md:block">
        <Button
          ref={desktopTriggerRef}
          type="button"
          variant="outline"
          disabled={disabled}
          onClick={() => setDesktopOpen((prev) => !prev)}
          aria-haspopup="menu"
          aria-expanded={desktopOpen}
          aria-controls={desktopMenuId}
          title={`Urutkan: ${labelAktif}`}
          aria-label={`Urutkan kategori, saat ini ${labelAktif}`}
          className={cn(triggerClass, "px-3.5")}
        >
          <ArrowUpDown
            aria-hidden="true"
            strokeWidth={1.75}
            className="size-4 shrink-0"
          />
          <span className="text-sm font-medium">Urutkan</span>
          {badgeAktif}
        </Button>

        {desktopOpen && (
          <div
            id={desktopMenuId}
            role="menu"
            aria-label="Pilih urutan kategori"
            className="absolute top-[calc(100%+0.5rem)] right-0 z-30 flex max-h-[70dvh] w-72 flex-col overflow-hidden rounded-xl border border-border-warm bg-surface shadow-sheet"
          >
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border-warm px-3 py-1.5">
              <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Urutkan
              </p>
              <Button
                type="button"
                variant="ghost"
                disabled={!aktif}
                onClick={() => pilihLangsungDesktop(DEFAULT_SORT)}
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
            </div>

            <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-1.5">
              {SORT_OPTIONS.map((opsi) => {
                const dipilih = sort === opsi.value;

                return (
                  <button
                    key={opsi.value}
                    type="button"
                    role="menuitemradio"
                    aria-checked={dipilih}
                    onClick={() => pilihLangsungDesktop(opsi.value)}
                    className={cn(
                      CONTROL,
                      "flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors",
                      dipilih
                        ? "bg-admin text-primary"
                        : "text-foreground hover:bg-admin",
                    )}
                  >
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

                    {dipilih && (
                      <Check
                        aria-hidden="true"
                        strokeWidth={1.75}
                        className="size-4 shrink-0 text-primary"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
