"use client";

import { useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

const SORT_LABELS = {
  harga_asc: "Harga Terendah",
  harga_desc: "Harga Tertinggi",
};

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-storefront)]";

function parseNonNegativeInt(raw) {
  if (raw === null || raw === undefined || raw === "") return null;
  const digits = String(raw).replace(/\D/g, "");
  if (!digits) return null;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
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

export default function ActiveFilterChips({ kategoriList = [], className }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();

  const activeChips = useMemo(
    () =>
      buildActiveChips(new URLSearchParams(searchParamsString), kategoriList),
    [searchParamsString, kategoriList],
  );

  if (activeChips.length === 0) {
    return null;
  }

  function handleRemove(keys) {
    router.push(buildUrlWithoutKeys(searchParamsString, keys), {
      scroll: false,
    });
  }

  function handleResetAll() {
    router.push("/katalog", { scroll: false });
  }

  return (
    <div
      role="region"
      aria-label="Filter katalog yang aktif"
      className={cn("hidden flex-wrap items-center gap-2 lg:flex", className)}
    >
      {activeChips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={() => handleRemove(chip.keys)}
          aria-label={`Hapus filter ${chip.label}`}
          className={cn(
            "group inline-flex min-h-11 min-w-11 items-center gap-1.5 rounded-full border border-border-control bg-surface px-3.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary",
            FOCUS_RING,
          )}
        >
          <span className="max-w-52 truncate">{chip.label}</span>
          <X
            aria-hidden="true"
            strokeWidth={1.75}
            className="size-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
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
            FOCUS_RING,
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
  );
}
