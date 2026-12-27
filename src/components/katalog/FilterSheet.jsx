"use client";

import { useId, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, RotateCcw, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { formatAngka, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

const PRICE_PRESETS = [
  {
    id: "under-25k",
    label: `< ${formatRupiah(25000)}`,
    minHarga: "",
    maxHarga: "25000",
  },
  {
    id: "25k-100k",
    label: `${formatRupiah(25000)} - ${formatRupiah(100000)}`,
    minHarga: "25000",
    maxHarga: "100000",
  },
  {
    id: "over-100k",
    label: `> ${formatRupiah(100000)}`,
    minHarga: "100000",
    maxHarga: "",
  },
];

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]";

const FOCUS_WITHIN_RING =
  "focus-within:ring-2 focus-within:ring-[var(--focus-ring)] focus-within:ring-offset-2 focus-within:ring-offset-[var(--surface)]";

function sanitizeDigits(value) {
  if (value === null || value === undefined) return "";
  const digits = String(value).replace(/\D/g, "");
  if (!digits) return "";
  return String(Number.parseInt(digits, 10));
}

function normalizePriceBounds(minRaw, maxRaw) {
  const minClean = sanitizeDigits(minRaw);
  const maxClean = sanitizeDigits(maxRaw);

  if (minClean && maxClean) {
    const minNum = Number(minClean);
    const maxNum = Number(maxClean);
    if (minNum > maxNum) {
      return { minHarga: String(maxNum), maxHarga: String(minNum) };
    }
  }

  return { minHarga: minClean, maxHarga: maxClean };
}

function parseFiltersFromParams(searchParams, fallback = {}) {
  const getVal = (key) => {
    if (searchParams && typeof searchParams.get === "function") {
      const val = searchParams.get(key);
      return val !== null ? val : "";
    }
    return fallback[key] ?? "";
  };

  const rawHandmade = getVal("handmade");
  const handmade =
    rawHandmade === "true" || rawHandmade === "false" ? rawHandmade : "";
  const rawSort = getVal("sort");
  const sort =
    rawSort === "harga_asc" || rawSort === "harga_desc" ? rawSort : "terbaru";
  const { minHarga, maxHarga } = normalizePriceBounds(
    getVal("minHarga"),
    getVal("maxHarga"),
  );

  return {
    cari: getVal("cari").trim(),
    kategori: getVal("kategori").trim(),
    handmade,
    bisaCustom: getVal("bisaCustom") === "true" ? "true" : "",
    readyStock: getVal("readyStock") === "true" ? "true" : "",
    minHarga,
    maxHarga,
    sort,
  };
}

function buildCatalogUrl(filters) {
  const params = new URLSearchParams();
  const { minHarga, maxHarga } = normalizePriceBounds(
    filters.minHarga,
    filters.maxHarga,
  );

  if (filters.cari) params.set("cari", filters.cari);
  if (filters.kategori) params.set("kategori", filters.kategori);
  if (filters.handmade === "true" || filters.handmade === "false") {
    params.set("handmade", filters.handmade);
  }
  if (filters.bisaCustom === "true") params.set("bisaCustom", "true");
  if (filters.readyStock === "true") params.set("readyStock", "true");
  if (minHarga) params.set("minHarga", minHarga);
  if (maxHarga) params.set("maxHarga", maxHarga);
  if (filters.sort === "harga_asc" || filters.sort === "harga_desc") {
    params.set("sort", filters.sort);
  }

  const qs = params.toString();
  return qs ? `/katalog?${qs}` : "/katalog";
}

function countActiveFilters(filters) {
  let count = 0;
  if (filters.kategori) count += 1;
  if (filters.handmade === "true" || filters.handmade === "false") count += 1;
  if (filters.bisaCustom === "true") count += 1;
  if (filters.readyStock === "true") count += 1;
  if (filters.minHarga || filters.maxHarga) count += 1;
  return count;
}

function countMatchingProducts(catalogIndex, filters) {
  if (!Array.isArray(catalogIndex)) return null;

  const { minHarga, maxHarga } = normalizePriceBounds(
    filters.minHarga,
    filters.maxHarga,
  );
  const minNum = minHarga ? Number(minHarga) : null;
  const maxNum = maxHarga ? Number(maxHarga) : null;

  let total = 0;
  for (const item of catalogIndex) {
    const itemSlug = item.kategoriSlug ?? item.kategori?.slug ?? "";
    if (filters.kategori && itemSlug !== filters.kategori) continue;
    if (filters.handmade === "true" && !item.isHandmade) continue;
    if (filters.handmade === "false" && item.isHandmade) continue;
    if (filters.bisaCustom === "true" && !item.bisaCustom) continue;
    if (filters.readyStock === "true" && Number(item.stok ?? 0) <= 0) continue;
    if (minNum !== null && Number(item.harga ?? 0) < minNum) continue;
    if (maxNum !== null && Number(item.harga ?? 0) > maxNum) continue;
    total += 1;
  }

  return total;
}

function FilterFields({
  idPrefix,
  kategoriList,
  categoryCounts,
  filters,
  minInput,
  maxInput,
  showApplyPriceButton,
  onSelectKategori,
  onMinInputChange,
  onMaxInputChange,
  onApplyPrice,
  onSelectPreset,
  onToggleHandmade,
  onToggleBisaCustom,
  onToggleReadyStock,
}) {
  const sifatOptions = [
    {
      id: "handmade-true",
      label: "Rajut Handmade",
      checked: filters.handmade === "true",
      onClick: () => onToggleHandmade("true"),
    },
    {
      id: "handmade-false",
      label: "Alat & Bahan",
      checked: filters.handmade === "false",
      onClick: () => onToggleHandmade("false"),
    },
    {
      id: "bisa-custom",
      label: "Bisa Custom",
      checked: filters.bisaCustom === "true",
      onClick: onToggleBisaCustom,
    },
    {
      id: "ready-stock",
      label: "Ready Stock",
      checked: filters.readyStock === "true",
      onClick: onToggleReadyStock,
    },
  ];

  return (
    <div className="space-y-4">
      {/* 1. Kategori */}
      <fieldset className="space-y-1.5">
        <legend className="text-sm font-semibold text-foreground">
          Kategori
        </legend>
        <div className="space-y-0.5">
          <label
            htmlFor={`${idPrefix}-kat-semua`}
            className={cn(
              "flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors lg:min-h-9",
              FOCUS_WITHIN_RING,
              !filters.kategori
                ? "bg-storefront font-semibold text-primary"
                : "text-foreground hover:bg-storefront",
            )}
          >
            <span className="flex min-w-0 items-center gap-2">
              <input
                id={`${idPrefix}-kat-semua`}
                type="radio"
                name={`${idPrefix}-kategori`}
                checked={!filters.kategori}
                onChange={() => onSelectKategori("")}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                  !filters.kategori
                    ? "border-primary bg-primary"
                    : "border-border-control bg-surface",
                )}
              >
                {!filters.kategori && (
                  <span className="size-1.5 rounded-full bg-primary-foreground" />
                )}
              </span>
              <span className="truncate">Semua Kategori</span>
            </span>
          </label>

          {kategoriList.map((kat) => {
            const isSelected = filters.kategori === kat.slug;
            const itemCount =
              categoryCounts instanceof Map
                ? (categoryCounts.get(kat.slug) ?? 0)
                : kat._count?.produk;

            return (
              <label
                key={kat.id}
                htmlFor={`${idPrefix}-kat-${kat.slug}`}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors lg:min-h-9",
                  FOCUS_WITHIN_RING,
                  isSelected
                    ? "bg-storefront font-semibold text-primary"
                    : "text-foreground hover:bg-storefront",
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <input
                    id={`${idPrefix}-kat-${kat.slug}`}
                    type="radio"
                    name={`${idPrefix}-kategori`}
                    checked={isSelected}
                    onChange={() => onSelectKategori(kat.slug)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                      isSelected
                        ? "border-primary bg-primary"
                        : "border-border-control bg-surface",
                    )}
                  >
                    {isSelected && (
                      <span className="size-1.5 rounded-full bg-primary-foreground" />
                    )}
                  </span>
                  <span className="truncate">{kat.nama}</span>
                </span>
                {typeof itemCount === "number" && (
                  <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                    ({formatAngka(itemCount)})
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* 2. Rentang Harga + 3 Preset Ringkas */}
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
                value={minInput}
                onChange={(event) =>
                  onMinInputChange(sanitizeDigits(event.target.value))
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter" && showApplyPriceButton) {
                    event.preventDefault();
                    onApplyPrice();
                  }
                }}
                placeholder="0"
                className={cn(
                  "min-h-11 rounded-lg border-border-control bg-surface pr-2 pl-7 text-sm tabular-nums text-foreground placeholder:text-muted-foreground lg:min-h-9",
                  FOCUS_RING,
                )}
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
                value={maxInput}
                onChange={(event) =>
                  onMaxInputChange(sanitizeDigits(event.target.value))
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter" && showApplyPriceButton) {
                    event.preventDefault();
                    onApplyPrice();
                  }
                }}
                placeholder="500000"
                className={cn(
                  "min-h-11 rounded-lg border-border-control bg-surface pr-2 pl-7 text-sm tabular-nums text-foreground placeholder:text-muted-foreground lg:min-h-9",
                  FOCUS_RING,
                )}
              />
            </div>
          </div>
        </div>

        {showApplyPriceButton && (
          <Button
            type="button"
            variant="outline"
            onClick={onApplyPrice}
            className={cn(
              "min-h-11 w-full rounded-lg border-border-control bg-surface text-xs font-semibold text-foreground hover:bg-storefront hover:text-primary lg:min-h-9",
              FOCUS_RING,
            )}
          >
            Terapkan Harga
          </Button>
        )}

        <div className="flex flex-wrap gap-1.5">
          {PRICE_PRESETS.map((preset) => {
            const isActive =
              minInput === preset.minHarga && maxInput === preset.maxHarga;

            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectPreset(preset)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-1 rounded-full border px-3 text-xs font-medium transition-colors lg:min-h-8 lg:px-2.5",
                  FOCUS_RING,
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border-control bg-surface text-foreground hover:border-primary hover:text-primary",
                )}
              >
                {isActive && (
                  <Check
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="size-3.5 shrink-0"
                  />
                )}
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* 3. Sifat Produk (Chip Ringkas) */}
      <fieldset className="space-y-2 border-t border-border-warm pt-3.5">
        <legend className="text-sm font-semibold text-foreground">
          Sifat Produk
        </legend>

        <div className="flex flex-wrap gap-1.5">
          {sifatOptions.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.checked}
              onClick={item.onClick}
              className={cn(
                "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors lg:min-h-9",
                FOCUS_RING,
                item.checked
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border-control bg-surface text-foreground hover:border-primary hover:text-primary",
              )}
            >
              {item.checked && (
                <Check
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-3.5 shrink-0"
                />
              )}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export default function FilterSheet({
  mode = "sheet",
  kategoriList = [],
  catalogIndex = null,
  initialFilters = {},
  totalProduk = 0,
  className,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const idPrefix = useId();

  const searchParamsString = searchParams.toString();
  const currentFilters = useMemo(
    () =>
      parseFiltersFromParams(
        new URLSearchParams(searchParamsString),
        initialFilters,
      ),
    [searchParamsString, initialFilters],
  );

  const activeFilterCount = useMemo(
    () => countActiveFilters(currentFilters),
    [currentFilters],
  );

  const categoryCounts = useMemo(() => {
    if (!Array.isArray(catalogIndex)) return null;
    const map = new Map();
    for (const item of catalogIndex) {
      const slug = item.kategoriSlug ?? item.kategori?.slug;
      if (slug) {
        map.set(slug, (map.get(slug) ?? 0) + 1);
      }
    }
    return map;
  }, [catalogIndex]);

  const currentPriceKey = `${currentFilters.minHarga}|${currentFilters.maxHarga}`;
  const [sidebarPriceDraft, setSidebarPriceDraft] = useState({
    sourceKey: currentPriceKey,
    minHarga: currentFilters.minHarga,
    maxHarga: currentFilters.maxHarga,
  });

  const sidebarMin =
    sidebarPriceDraft.sourceKey === currentPriceKey
      ? sidebarPriceDraft.minHarga
      : currentFilters.minHarga;
  const sidebarMax =
    sidebarPriceDraft.sourceKey === currentPriceKey
      ? sidebarPriceDraft.maxHarga
      : currentFilters.maxHarga;

  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(currentFilters);

  const previewCount = useMemo(() => {
    const matched = countMatchingProducts(catalogIndex, draft);
    return matched !== null ? matched : totalProduk;
  }, [catalogIndex, draft, totalProduk]);

  function pushFilters(nextFilters) {
    router.push(buildCatalogUrl(nextFilters), { scroll: false });
  }

  function applyToggleHandmade(base, targetValue) {
    const nextHandmade = base.handmade === targetValue ? "" : targetValue;
    return {
      ...base,
      handmade: nextHandmade,
      bisaCustom: nextHandmade === "false" ? "" : base.bisaCustom,
    };
  }

  function applyToggleBisaCustom(base) {
    const nextCustom = base.bisaCustom === "true" ? "" : "true";
    return {
      ...base,
      bisaCustom: nextCustom,
      handmade:
        nextCustom === "true" && base.handmade === "false" ? "" : base.handmade,
    };
  }

  function applySelectPreset(base, preset) {
    const isSame =
      base.minHarga === preset.minHarga && base.maxHarga === preset.maxHarga;
    return {
      ...base,
      minHarga: isSame ? "" : preset.minHarga,
      maxHarga: isSame ? "" : preset.maxHarga,
    };
  }

  function handleResetSidebar() {
    pushFilters({
      cari: currentFilters.cari,
      kategori: "",
      handmade: "",
      bisaCustom: "",
      readyStock: "",
      minHarga: "",
      maxHarga: "",
      sort: currentFilters.sort,
    });
  }

  if (mode === "sidebar") {
    return (
      <aside
        aria-label="Filter katalog produk"
        className={cn(
          "rounded-xl border border-border-warm bg-surface p-4 lg:sticky lg:top-20",
          className,
        )}
      >
        <div className="mb-3 flex items-center justify-between gap-2 border-b border-border-warm pb-2.5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-4 text-primary"
            />
            <h2 className="text-sm font-semibold text-foreground">
              Filter Produk
            </h2>
          </div>

          {activeFilterCount > 0 && (
            <Button
              type="button"
              variant="ghost"
              onClick={handleResetSidebar}
              className={cn(
                "min-h-11 rounded-lg px-2 text-xs font-semibold text-primary hover:bg-storefront hover:text-primary-hover lg:min-h-8",
                FOCUS_RING,
              )}
            >
              <RotateCcw
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-3.5"
              />
              <span>Reset</span>
            </Button>
          )}
        </div>

        <FilterFields
          idPrefix={`${idPrefix}-desktop`}
          kategoriList={kategoriList}
          categoryCounts={categoryCounts}
          filters={currentFilters}
          minInput={sidebarMin}
          maxInput={sidebarMax}
          showApplyPriceButton={true}
          onSelectKategori={(slug) =>
            pushFilters({ ...currentFilters, kategori: slug })
          }
          onMinInputChange={(val) =>
            setSidebarPriceDraft({
              sourceKey: currentPriceKey,
              minHarga: val,
              maxHarga: sidebarMax,
            })
          }
          onMaxInputChange={(val) =>
            setSidebarPriceDraft({
              sourceKey: currentPriceKey,
              minHarga: sidebarMin,
              maxHarga: val,
            })
          }
          onApplyPrice={() =>
            pushFilters({
              ...currentFilters,
              minHarga: sidebarMin,
              maxHarga: sidebarMax,
            })
          }
          onSelectPreset={(preset) =>
            pushFilters(applySelectPreset(currentFilters, preset))
          }
          onToggleHandmade={(val) =>
            pushFilters(applyToggleHandmade(currentFilters, val))
          }
          onToggleBisaCustom={() =>
            pushFilters(applyToggleBisaCustom(currentFilters))
          }
          onToggleReadyStock={() =>
            pushFilters({
              ...currentFilters,
              readyStock: currentFilters.readyStock === "true" ? "" : "true",
            })
          }
        />
      </aside>
    );
  }

  function handleSheetOpenChange(nextOpen) {
    if (nextOpen) {
      setDraft(currentFilters);
    }
    setOpen(nextOpen);
  }

  function handleResetDraft() {
    setDraft({
      cari: currentFilters.cari,
      kategori: "",
      handmade: "",
      bisaCustom: "",
      readyStock: "",
      minHarga: "",
      maxHarga: "",
      sort: currentFilters.sort,
    });
  }

  function handleApplySheet() {
    pushFilters(draft);
    setOpen(false);
  }

  const hasActiveFilters = activeFilterCount > 0;

  return (
    <Sheet open={open} onOpenChange={handleSheetOpenChange}>
      <SheetTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={
              hasActiveFilters
                ? `Buka filter produk, ${activeFilterCount} filter aktif`
                : "Buka filter produk"
            }
            className={cn(
              "relative min-h-11 min-w-11 rounded-lg transition-colors",
              hasActiveFilters
                ? "border-primary bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary"
                : "border-border-control bg-surface text-foreground hover:bg-storefront hover:text-primary",
              FOCUS_RING,
              className,
            )}
          />
        }
      >
        <SlidersHorizontal
          aria-hidden="true"
          strokeWidth={1.75}
          className="size-4"
        />
        {hasActiveFilters && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1.5 -right-1.5 inline-flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-[var(--surface)]"
          >
            <Check strokeWidth={1.75} className="size-2.5" />
          </span>
        )}
      </SheetTrigger>

      <SheetContent
        side="bottom"
        className="flex max-h-[85dvh] flex-col gap-0 rounded-t-2xl border-t border-border-warm bg-surface p-0 shadow-sheet"
      >
        <div
          aria-hidden="true"
          className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-border-warm"
        />

        <SheetHeader className="shrink-0 border-b border-border-warm px-4 pt-3 pb-2.5 pr-14 text-left">
          <SheetTitle className="text-base font-semibold text-foreground">
            Filter Produk
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            Sesuaikan kategori, rentang harga, dan sifat produk.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4 py-3.5">
          <FilterFields
            idPrefix={`${idPrefix}-mobile`}
            kategoriList={kategoriList}
            categoryCounts={categoryCounts}
            filters={draft}
            minInput={draft.minHarga}
            maxInput={draft.maxHarga}
            showApplyPriceButton={false}
            onSelectKategori={(slug) =>
              setDraft((prev) => ({ ...prev, kategori: slug }))
            }
            onMinInputChange={(val) =>
              setDraft((prev) => ({ ...prev, minHarga: val }))
            }
            onMaxInputChange={(val) =>
              setDraft((prev) => ({ ...prev, maxHarga: val }))
            }
            onApplyPrice={() => {}}
            onSelectPreset={(preset) =>
              setDraft((prev) => applySelectPreset(prev, preset))
            }
            onToggleHandmade={(val) =>
              setDraft((prev) => applyToggleHandmade(prev, val))
            }
            onToggleBisaCustom={() =>
              setDraft((prev) => applyToggleBisaCustom(prev))
            }
            onToggleReadyStock={() =>
              setDraft((prev) => ({
                ...prev,
                readyStock: prev.readyStock === "true" ? "" : "true",
              }))
            }
          />
        </div>

        <SheetFooter className="shrink-0 flex-row items-center gap-3 border-t border-border-warm bg-surface px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <Button
            type="button"
            variant="outline"
            onClick={handleResetDraft}
            className={cn(
              "min-h-12 shrink-0 rounded-lg border-border-control bg-surface px-4 text-sm font-medium text-foreground hover:bg-storefront",
              FOCUS_RING,
            )}
          >
            Reset
          </Button>
          <Button
            type="button"
            onClick={handleApplySheet}
            className={cn(
              "min-h-12 flex-1 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover",
              FOCUS_RING,
            )}
          >
            Tampilkan {formatAngka(previewCount)} produk
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
