"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  Check,
  LayoutGrid,
  List,
  RotateCcw,
  SearchX,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import ProductCard from "@/components/storefront/ProductCard";
import FilterSheet from "@/components/katalog/FilterSheet";
import { formatAngka, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

const SORT_OPTIONS = [
  { value: "terbaru", label: "Terbaru" },
  { value: "harga_asc", label: "Harga Terendah" },
  { value: "harga_desc", label: "Harga Tertinggi" },
];

const SORT_LABELS = {
  harga_asc: "Harga Terendah",
  harga_desc: "Harga Tertinggi",
};

const FOCUS_RING_SURFACE =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]";

const FOCUS_RING_STOREFRONT =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-storefront)]";

function parseNonNegativeInt(raw) {
  if (raw === null || raw === undefined || raw === "") return null;
  const digits = String(raw).replace(/\D/g, "");
  if (!digits) return null;
  const num = Number.parseInt(digits, 10);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

function buildActiveChips(searchParams, kategoriList) {
  const chips = [];
  const kategoriMap = new Map(kategoriList.map((kat) => [kat.slug, kat.nama]));

  const cari = (searchParams.get("cari") || "").trim();
  if (cari) {
    chips.push({
      id: "cari",
      label: `Cari: "${cari}"`,
      keys: ["cari"],
    });
  }

  const kategori = (searchParams.get("kategori") || "").trim();
  if (kategori) {
    chips.push({
      id: "kategori",
      label: `Kategori: ${kategoriMap.get(kategori) || kategori}`,
      keys: ["kategori"],
    });
  }

  const rawMin = parseNonNegativeInt(searchParams.get("minHarga"));
  const rawMax = parseNonNegativeInt(searchParams.get("maxHarga"));
  if (rawMin !== null || rawMax !== null) {
    let minVal = rawMin;
    let maxVal = rawMax;
    if (minVal !== null && maxVal !== null && minVal > maxVal) {
      [minVal, maxVal] = [maxVal, minVal];
    }

    let priceLabel = "";
    if (minVal !== null && maxVal !== null) {
      priceLabel = `${formatRupiah(minVal)} - ${formatRupiah(maxVal)}`;
    } else if (minVal !== null) {
      priceLabel = `Min ${formatRupiah(minVal)}`;
    } else {
      priceLabel = `Maks ${formatRupiah(maxVal)}`;
    }

    chips.push({
      id: "harga",
      label: priceLabel,
      keys: ["minHarga", "maxHarga"],
    });
  }

  const handmade = searchParams.get("handmade");
  if (handmade === "true") {
    chips.push({
      id: "handmade",
      label: "Rajut Handmade",
      keys: ["handmade"],
    });
  } else if (handmade === "false") {
    chips.push({
      id: "handmade",
      label: "Alat & Bahan",
      keys: ["handmade"],
    });
  }

  if (searchParams.get("bisaCustom") === "true") {
    chips.push({
      id: "bisaCustom",
      label: "Bisa Custom",
      keys: ["bisaCustom"],
    });
  }

  if (searchParams.get("readyStock") === "true") {
    chips.push({
      id: "readyStock",
      label: "Ready Stock",
      keys: ["readyStock"],
    });
  }

  const sort = searchParams.get("sort");
  if (sort && SORT_LABELS[sort]) {
    chips.push({
      id: "sort",
      label: `Urut: ${SORT_LABELS[sort]}`,
      keys: ["sort"],
    });
  }

  return chips;
}

function buildUrlWithoutKeys(searchParamsString, keysToRemove) {
  const params = new URLSearchParams(searchParamsString);
  params.delete("page");
  for (const key of keysToRemove) {
    params.delete(key);
  }
  const qs = params.toString();
  return qs ? `/katalog?${qs}` : "/katalog";
}

function buildUrlWithSort(searchParamsString, nextSort) {
  const params = new URLSearchParams(searchParamsString);
  params.delete("page");
  if (nextSort === "harga_asc" || nextSort === "harga_desc") {
    params.set("sort", nextSort);
  } else {
    params.delete("sort");
  }
  const qs = params.toString();
  return qs ? `/katalog?${qs}` : "/katalog";
}

export default function CatalogControls({
  totalProduk = 0,
  produkList,
  kategoriList = [],
  catalogIndex = null,
  initialFilters = {},
  viewMode: controlledViewMode,
  onViewModeChange,
  showActiveChips = true,
  mobileFilterSlot,
  className,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sortMenuId = useId();
  const sortContainerRef = useRef(null);
  const sortTriggerRef = useRef(null);

  const [internalViewMode, setInternalViewMode] = useState("grid");
  const [isSortOpen, setIsSortOpen] = useState(false);

  const currentViewMode = controlledViewMode ?? internalViewMode;
  const searchParamsString = searchParams.toString();

  const rawSort = searchParams.get("sort") || initialFilters.sort || "terbaru";
  const currentSort =
    rawSort === "harga_asc" || rawSort === "harga_desc" ? rawSort : "terbaru";
  const isSortActive = currentSort !== "terbaru";
  const activeSortLabel =
    SORT_OPTIONS.find((opt) => opt.value === currentSort)?.label || "Terbaru";

  const activeChips = useMemo(
    () =>
      buildActiveChips(new URLSearchParams(searchParamsString), kategoriList),
    [searchParamsString, kategoriList],
  );

  useEffect(() => {
    if (!isSortOpen) return;

    function handlePointerDown(event) {
      if (!sortContainerRef.current?.contains(event.target)) {
        setIsSortOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsSortOpen(false);
        sortTriggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSortOpen]);

  function handleViewModeChange(nextMode) {
    if (onViewModeChange) {
      onViewModeChange(nextMode);
      return;
    }
    setInternalViewMode(nextMode);
  }

  function handleSelectSort(nextSort) {
    setIsSortOpen(false);
    router.push(buildUrlWithSort(searchParamsString, nextSort), {
      scroll: false,
    });
  }

  function handleRemoveChip(keys) {
    router.push(buildUrlWithoutKeys(searchParamsString, keys), {
      scroll: false,
    });
  }

  function handleResetAll() {
    router.push("/katalog", { scroll: false });
  }

  const hasProdukList = Array.isArray(produkList);
  const safeTotal =
    Number.isFinite(totalProduk) && totalProduk > 0 ? totalProduk : 0;

  return (
    <div className={cn("space-y-4", className)}>
      {/* Baris 1: Toolbar Kontrol (Filter Mobile + Urutkan | Layout Switch) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="lg:hidden">
              {mobileFilterSlot ?? (
                <FilterSheet
                  mode="sheet"
                  kategoriList={kategoriList}
                  catalogIndex={catalogIndex}
                  initialFilters={initialFilters}
                  totalProduk={safeTotal}
                />
              )}
            </div>

            {/* Tombol Urutkan (ArrowUpDown + Popover) */}
            <div ref={sortContainerRef} className="relative">
              <Button
                ref={sortTriggerRef}
                type="button"
                variant="outline"
                onClick={() => setIsSortOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={isSortOpen}
                aria-controls={sortMenuId}
                aria-label={`Urutkan produk, saat ini ${activeSortLabel}`}
                className={cn(
                  "relative min-h-11 min-w-11 gap-2 rounded-lg px-0 transition-colors sm:px-3.5",
                  isSortActive
                    ? "border-primary bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary"
                    : "border-border-control bg-surface text-foreground hover:bg-storefront hover:text-primary",
                  FOCUS_RING_SURFACE,
                )}
              >
                <ArrowUpDown
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-4 shrink-0"
                />
                <span className="hidden text-sm font-medium sm:inline">
                  {isSortActive ? activeSortLabel : "Urutkan"}
                </span>
                {isSortActive && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-1.5 -right-1.5 inline-flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-[var(--surface)]"
                  >
                    <Check strokeWidth={1.75} className="size-2.5" />
                  </span>
                )}
              </Button>

              {isSortOpen && (
                <div
                  id={sortMenuId}
                  role="menu"
                  aria-label="Pilih urutan produk"
                  className="absolute top-[calc(100%+0.5rem)] left-0 z-30 w-52 rounded-xl border border-border-warm bg-surface p-1.5 shadow-sheet"
                >
                  <p className="px-2.5 pt-1 pb-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Urutkan
                  </p>
                  {SORT_OPTIONS.map((option) => {
                    const isSelected = currentSort === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="menuitemradio"
                        aria-checked={isSelected}
                        onClick={() => handleSelectSort(option.value)}
                        className={cn(
                          "flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-2.5 text-left text-sm transition-colors",
                          FOCUS_RING_SURFACE,
                          isSelected
                            ? "bg-storefront font-semibold text-primary"
                            : "text-foreground hover:bg-storefront",
                        )}
                      >
                        <span>{option.label}</span>
                        {isSelected && (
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
              )}
            </div>
          </div>

          <div
            role="group"
            aria-label="Pilih tampilan daftar produk"
            className="inline-flex shrink-0 items-center overflow-hidden rounded-lg border border-border-control bg-surface"
          >
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Tampilan grid"
              aria-pressed={currentViewMode === "grid"}
              onClick={() => handleViewModeChange("grid")}
              className={cn(
                "min-h-11 min-w-11 rounded-none border-r border-border-control transition-colors",
                FOCUS_RING_SURFACE,
                currentViewMode === "grid"
                  ? "bg-primary text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground"
                  : "bg-surface text-muted-foreground hover:bg-storefront hover:text-foreground",
              )}
            >
              <LayoutGrid
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-4"
              />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Tampilan daftar ringkas"
              aria-pressed={currentViewMode === "list"}
              onClick={() => handleViewModeChange("list")}
              className={cn(
                "min-h-11 min-w-11 rounded-none transition-colors",
                FOCUS_RING_SURFACE,
                currentViewMode === "list"
                  ? "bg-primary text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground"
                  : "bg-surface text-muted-foreground hover:bg-storefront hover:text-foreground",
              )}
            >
              <List aria-hidden="true" strokeWidth={1.75} className="size-4" />
            </Button>
          </div>
        </div>

        {/* Baris 2: Informasi Jumlah Hasil Terpisah */}
        <p aria-live="polite" className="text-sm text-muted-foreground">
          Menampilkan{" "}
          <span className="font-semibold tabular-nums text-foreground">
            {formatAngka(safeTotal)}
          </span>{" "}
          produk
        </p>
      </div>

      {/* Chip Filter Aktif (Khusus Desktop) */}
      {showActiveChips && activeChips.length > 0 && (
        <div
          aria-label="Filter aktif"
          className="hidden flex-wrap items-center gap-2 lg:flex"
        >
          {activeChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => handleRemoveChip(chip.keys)}
              aria-label={`Hapus filter ${chip.label}`}
              className={cn(
                "inline-flex min-h-11 min-w-11 items-center gap-1.5 rounded-full border border-border-control bg-surface px-3.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary",
                FOCUS_RING_STOREFRONT,
              )}
            >
              <span className="max-w-52 truncate">{chip.label}</span>
              <X
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-3.5 shrink-0"
              />
            </button>
          ))}

          {activeChips.length > 1 && (
            <Button
              type="button"
              variant="ghost"
              onClick={handleResetAll}
              className={cn(
                "min-h-11 rounded-full px-3 text-xs font-semibold text-primary hover:bg-surface hover:text-primary-hover",
                FOCUS_RING_STOREFRONT,
              )}
            >
              <RotateCcw
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-3.5"
              />
              <span>Reset Semua</span>
            </Button>
          )}
        </div>
      )}

      {/* Daftar / Grid Produk (opsional bila produkList dikirim dari page.js) */}
      {hasProdukList &&
        (produkList.length > 0 ? (
          <div
            className={cn(
              currentViewMode === "list"
                ? "flex flex-col gap-3"
                : "grid grid-cols-2 auto-rows-fr gap-3 sm:gap-4 xl:grid-cols-3",
            )}
          >
            {produkList.map((produk, index) => (
              <ProductCard
                key={produk.id}
                produk={produk}
                variant={currentViewMode}
                preload={index < 4}
              />
            ))}
          </div>
        ) : (
          <Card className="flex flex-col items-center gap-3.5 rounded-xl border border-border-warm bg-surface px-6 py-12 text-center ring-0 ring-transparent [--card-spacing:0px]">
            <span
              aria-hidden="true"
              className="flex size-16 items-center justify-center rounded-full bg-storefront text-muted-foreground"
            >
              <SearchX strokeWidth={1.75} className="size-10" />
            </span>

            <div className="space-y-1">
              <h2 className="text-base font-semibold text-foreground">
                Produk yang dicari belum ditemukan
              </h2>
              <p className="max-w-md text-sm text-muted-foreground">
                {activeChips.length > 0
                  ? "Coba kurangi beberapa filter atau gunakan kata kunci lain untuk melihat koleksi rajutan dan alat merajut kami."
                  : "Saat ini koleksi katalog sedang disiapkan. Silakan kembali beberapa saat lagi."}
              </p>
            </div>

            {activeChips.length > 0 ? (
              <Button
                render={<Link href="/katalog" />}
                nativeButton={false}
                className={cn(
                  "mt-1 min-h-11 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary-hover",
                  FOCUS_RING_SURFACE,
                )}
              >
                <RotateCcw
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-4"
                />
                <span>Reset Filter</span>
              </Button>
            ) : (
              <Button
                variant="outline"
                render={<Link href="/" />}
                nativeButton={false}
                className={cn(
                  "mt-1 min-h-11 rounded-lg border-border-control bg-surface px-5 text-sm font-medium text-foreground hover:bg-storefront",
                  FOCUS_RING_SURFACE,
                )}
              >
                Kembali ke Beranda
              </Button>
            )}
          </Card>
        ))}
    </div>
  );
}
