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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  BATAS_STOK_MENIPIS,
  CONTROL,
  FILTER_KOSONG,
  hitungFilterAktif,
  hitungProdukCocok,
  isAlatBahan,
  normalizeRentangHarga,
  PRESET_HARGA,
  sanitizeHarga,
} from "./productUtils";

const FOCUS_WITHIN_RING =
  "focus-within:outline-solid focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring";

const OPSI_STATUS = [
  { value: "", label: "Semua Status" },
  { value: "aktif", label: "Aktif" },
  { value: "nonaktif", label: "Non-aktif" },
];

const OPSI_STOK = [
  { value: "", label: "Semua Stok" },
  { value: "tersedia", label: "Tersedia (> 0)" },
  { value: "menipis", label: `Menipis (1–${BATAS_STOK_MENIPIS})` },
  { value: "habis", label: "Habis (0)" },
];

function ambilDraft(filter) {
  return {
    kategori: filter?.kategori ?? "",
    status: filter?.status ?? "",
    stok: filter?.stok ?? "",
    handmade: filter?.handmade ?? "",
    bisaCustom: filter?.bisaCustom ?? "",
    po: filter?.po ?? "",
    minHarga: filter?.minHarga ?? "",
    maxHarga: filter?.maxHarga ?? "",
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

function ProductFilterFields({
  idPrefix,
  draft,
  setDraft,
  daftarKategori,
  indexProduk,
  jumlahPerKategori,
  kategoriAlatBahan,
  pilihKategori,
  pilihPresetHarga,
  opsiSifat,
}) {
  return (
    <>
      {/* 1. Kategori */}
      <fieldset className="space-y-1.5">
        <legend className="text-sm font-semibold text-foreground">
          Kategori
        </legend>
        <div className="space-y-0.5">
          <label
            htmlFor={`${idPrefix}-kat-semua`}
            className={cn(
              "flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors",
              FOCUS_WITHIN_RING,
              !draft.kategori
                ? "bg-admin font-semibold text-primary"
                : "text-foreground hover:bg-admin",
            )}
          >
            <span className="flex min-w-0 items-center gap-2">
              <input
                id={`${idPrefix}-kat-semua`}
                type="radio"
                name={`${idPrefix}-kategori`}
                checked={!draft.kategori}
                onChange={() => pilihKategori("")}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                  !draft.kategori
                    ? "border-primary bg-primary"
                    : "border-border-control bg-surface",
                )}
              >
                {!draft.kategori && (
                  <span className="size-1.5 rounded-full bg-primary-foreground" />
                )}
              </span>
              <span className="truncate">Semua Kategori</span>
            </span>
            {Array.isArray(indexProduk) && (
              <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                ({formatAngka(indexProduk.length)})
              </span>
            )}
          </label>

          {daftarKategori.map((kat) => {
            const dipilih = draft.kategori === kat.slug;
            const jumlah =
              jumlahPerKategori instanceof Map
                ? (jumlahPerKategori.get(kat.slug) ?? 0)
                : null;

            return (
              <label
                key={kat.id}
                htmlFor={`${idPrefix}-kat-${kat.slug}`}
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
                    id={`${idPrefix}-kat-${kat.slug}`}
                    type="radio"
                    name={`${idPrefix}-kategori`}
                    checked={dipilih}
                    onChange={() => pilihKategori(kat.slug)}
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
                  <span className="truncate">{kat.nama}</span>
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

      {/* 2. Status Tayang */}
      <fieldset className="space-y-2 border-t border-border-warm pt-3.5">
        <legend className="text-sm font-semibold text-foreground">
          Status Tayang
        </legend>
        <div className="flex flex-wrap gap-2">
          {OPSI_STATUS.map((opsi) => (
            <FilterChip
              key={opsi.value || "semua"}
              label={opsi.label}
              aktif={draft.status === opsi.value}
              onClick={() =>
                setDraft((prev) => ({ ...prev, status: opsi.value }))
              }
            />
          ))}
        </div>
      </fieldset>

      {/* 3. Kondisi Stok */}
      <fieldset className="space-y-2 border-t border-border-warm pt-3.5">
        <legend className="text-sm font-semibold text-foreground">
          Kondisi Stok
        </legend>
        <div className="flex flex-wrap gap-2">
          {OPSI_STOK.map((opsi) => (
            <FilterChip
              key={opsi.value || "semua"}
              label={opsi.label}
              aktif={draft.stok === opsi.value}
              onClick={() =>
                setDraft((prev) => ({ ...prev, stok: opsi.value }))
              }
            />
          ))}
        </div>
      </fieldset>

      {/* 4. Rentang Harga + 3 Preset Cepat */}
      <fieldset className="space-y-2.5 border-t border-border-warm pt-3.5">
        <legend className="text-sm font-semibold text-foreground">
          Rentang Harga
        </legend>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label
              htmlFor={`${idPrefix}-min-harga`}
              className="text-xs font-medium text-muted-foreground"
            >
              Minimum
            </Label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-xs font-medium text-muted-foreground"
              >
                Rp
              </span>
              <Input
                id={`${idPrefix}-min-harga`}
                type="text"
                inputMode="numeric"
                value={draft.minHarga}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    minHarga: sanitizeHarga(event.target.value),
                  }))
                }
                placeholder="0"
                className="h-11 min-h-11 rounded-lg border-border-control bg-surface pr-2 pl-7 text-sm text-foreground tabular-nums placeholder:text-muted-foreground"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label
              htmlFor={`${idPrefix}-max-harga`}
              className="text-xs font-medium text-muted-foreground"
            >
              Maksimum
            </Label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-xs font-medium text-muted-foreground"
              >
                Rp
              </span>
              <Input
                id={`${idPrefix}-max-harga`}
                type="text"
                inputMode="numeric"
                value={draft.maxHarga}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    maxHarga: sanitizeHarga(event.target.value),
                  }))
                }
                placeholder="500000"
                className="h-11 min-h-11 rounded-lg border-border-control bg-surface pr-2 pl-7 text-sm text-foreground tabular-nums placeholder:text-muted-foreground"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESET_HARGA.map((preset) => (
            <FilterChip
              key={preset.id}
              label={preset.label}
              aktif={
                draft.minHarga === preset.minHarga &&
                draft.maxHarga === preset.maxHarga
              }
              onClick={() => pilihPresetHarga(preset)}
            />
          ))}
        </div>
      </fieldset>

      {/* 5. Sifat Produk */}
      <fieldset className="space-y-2 border-t border-border-warm pt-3.5">
        <legend className="text-sm font-semibold text-foreground">
          Sifat Produk
        </legend>
        <div className="flex flex-wrap gap-2">
          {opsiSifat.map((item) => (
            <FilterChip
              key={item.id}
              label={item.label}
              aktif={item.aktif}
              disabled={item.disabled}
              onClick={item.onClick}
            />
          ))}
        </div>
        {kategoriAlatBahan && (
          <p className="text-xs text-muted-foreground">
            Kategori Alat &amp; Bahan tidak memakai label Handmade maupun Bisa
            Custom.
          </p>
        )}
      </fieldset>
    </>
  );
}

export default function ProductFilterSheet({
  filter,
  daftarKategori = [],
  indexProduk = null,
  totalProduk = 0,
  disabled = false,
  onApply,
  className,
}) {
  const idPrefix = useId();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [draft, setDraft] = useState(() => ambilDraft(filter));

  const jumlahAktif = hitungFilterAktif(filter);
  const aktif = jumlahAktif > 0;
  const bisaReset = hitungFilterAktif(draft) > 0;
  const kategoriAlatBahan = isAlatBahan({ slug: draft.kategori });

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

  const jumlahPerKategori = useMemo(() => {
    if (!Array.isArray(indexProduk)) return null;
    const peta = new Map();
    for (const item of indexProduk) {
      const slug = item.kategoriSlug ?? item.kategori?.slug;
      if (slug) {
        peta.set(slug, (peta.get(slug) ?? 0) + 1);
      }
    }
    return peta;
  }, [indexProduk]);

  const previewCount = useMemo(() => {
    const cocok = hitungProdukCocok(indexProduk, draft);
    return cocok !== null ? cocok : totalProduk;
  }, [indexProduk, draft, totalProduk]);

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

  function pilihKategori(slug) {
    setDraft((prev) => {
      const berikutnya = { ...prev, kategori: slug };
      // Aturan keras Alat & Bahan: tidak bisa digabung dengan filter Handmade / Bisa Custom
      if (isAlatBahan({ slug })) {
        if (berikutnya.handmade === "true") berikutnya.handmade = "";
        berikutnya.bisaCustom = "";
      }
      return berikutnya;
    });
  }

  function toggleHandmade(target) {
    setDraft((prev) => {
      const nextHandmade = prev.handmade === target ? "" : target;
      return {
        ...prev,
        handmade: nextHandmade,
        bisaCustom: nextHandmade === "false" ? "" : prev.bisaCustom,
      };
    });
  }

  function toggleBisaCustom() {
    setDraft((prev) => {
      const nextCustom = prev.bisaCustom === "true" ? "" : "true";
      return {
        ...prev,
        bisaCustom: nextCustom,
        handmade:
          nextCustom === "true" && prev.handmade === "false"
            ? ""
            : prev.handmade,
      };
    });
  }

  function pilihPresetHarga(preset) {
    setDraft((prev) => {
      const sama =
        prev.minHarga === preset.minHarga && prev.maxHarga === preset.maxHarga;
      return {
        ...prev,
        minHarga: sama ? "" : preset.minHarga,
        maxHarga: sama ? "" : preset.maxHarga,
      };
    });
  }

  function terapkan() {
    const { minHarga, maxHarga } = normalizeRentangHarga(
      draft.minHarga,
      draft.maxHarga,
    );
    setMobileOpen(false);
    setDesktopOpen(false);
    onApply({
      ...draft,
      minHarga,
      maxHarga,
    });
  }

  const opsiSifat = [
    {
      id: "handmade-true",
      label: "Rajut Handmade",
      aktif: draft.handmade === "true",
      disabled: kategoriAlatBahan,
      onClick: () => toggleHandmade("true"),
    },
    {
      id: "handmade-false",
      label: "Alat & Bahan",
      aktif: draft.handmade === "false",
      disabled: false,
      onClick: () => toggleHandmade("false"),
    },
    {
      id: "bisa-custom",
      label: "Bisa Custom",
      aktif: draft.bisaCustom === "true",
      disabled: kategoriAlatBahan,
      onClick: toggleBisaCustom,
    },
    {
      id: "pre-order",
      label: "Pre-Order",
      aktif: draft.po === "true",
      disabled: false,
      onClick: () =>
        setDraft((prev) => ({ ...prev, po: prev.po === "true" ? "" : "true" })),
    },
  ];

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
      onClick={() => setDraft({ ...FILTER_KOSONG })}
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
    daftarKategori,
    indexProduk,
    jumlahPerKategori,
    kategoriAlatBahan,
    pilihKategori,
    pilihPresetHarga,
    opsiSifat,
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
                  aktif ? `Filter (${jumlahAktif} aktif)` : "Filter produk"
                }
                aria-label={
                  aktif
                    ? `Buka filter produk, ${jumlahAktif} filter aktif`
                    : "Buka filter produk"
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
                  Filter Produk
                </SheetTitle>
                <SheetDescription className="text-xs text-muted-foreground">
                  Sesuaikan kategori, status tayang, stok, harga, dan sifat
                  produk.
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
              <ProductFilterFields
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
                Tampilkan {formatAngka(previewCount)} produk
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
          title={aktif ? `Filter (${jumlahAktif} aktif)` : "Filter produk"}
          aria-label={
            aktif
              ? `Buka filter produk, ${jumlahAktif} filter aktif`
              : "Buka filter produk"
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
                  Filter Produk
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Sesuaikan kategori, status tayang, stok, harga, dan sifat
                  produk.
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
              <ProductFilterFields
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
                Tampilkan {formatAngka(previewCount)} produk
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
