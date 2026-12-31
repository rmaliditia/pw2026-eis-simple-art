"use client";

import { useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpDown, LoaderCircle, RotateCcw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  CONTROL,
  DEFAULT_SORT,
  DEFAULT_STATUS_FILTER,
  SORT_OPTIONS,
  STATUS_FILTER_OPTIONS,
  hrefKategori,
} from "./categoryUtils";

const DEFAULT_SUMMARY = {
  totalKategori: 0,
  kategoriTerisi: 0,
  kategoriKosong: 0,
};

export default function CategorySearch({
  cari = "",
  status = DEFAULT_STATUS_FILTER,
  sort = DEFAULT_SORT,
  summary,
}) {
  const router = useRouter();
  const inputRef = useRef(null);
  const timerRef = useRef(null);
  const [isPending, startTransition] = useTransition();

  // Samakan isi input dengan URL (mis. setelah "Reset"), kecuali sedang diketik
  useEffect(() => {
    const input = inputRef.current;
    if (input && document.activeElement !== input) input.value = cari;
  }, [cari]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const ringkasan = summary ?? DEFAULT_SUMMARY;
  const jumlahPerStatus = {
    semua: ringkasan.totalKategori ?? 0,
    terisi: ringkasan.kategoriTerisi ?? 0,
    kosong: ringkasan.kategoriKosong ?? 0,
  };

  const adaFilterAktif =
    Boolean(cari) ||
    status !== DEFAULT_STATUS_FILTER ||
    sort !== DEFAULT_SORT;

  const labelSortAktif =
    SORT_OPTIONS.find((opsi) => opsi.value === sort)?.label ??
    SORT_OPTIONS[0].label;

  function navigasi(paramsBaru) {
    clearTimeout(timerRef.current);
    startTransition(() => {
      router.replace(hrefKategori({ ...paramsBaru, page: 1 }), {
        scroll: false,
      });
    });
  }

  function handleSearchChange(event) {
    const nilai = event.target.value.trim();
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      startTransition(() => {
        router.replace(
          hrefKategori({ cari: nilai, status, sort, page: 1 }),
          { scroll: false },
        );
      });
    }, 300);
  }

  function handleStatusChange(statusBaru) {
    if (statusBaru === status) return;
    const nilaiCari = inputRef.current ? inputRef.current.value.trim() : cari;
    navigasi({ cari: nilaiCari, status: statusBaru, sort });
  }

  function handleSortChange(sortBaru) {
    if (!sortBaru || sortBaru === sort) return;
    const nilaiCari = inputRef.current ? inputRef.current.value.trim() : cari;
    navigasi({ cari: nilaiCari, status, sort: sortBaru });
  }

  function handleReset() {
    clearTimeout(timerRef.current);
    if (inputRef.current) inputRef.current.value = "";
    startTransition(() => {
      router.replace("/dashboard/kategori", { scroll: false });
    });
  }

  const IkonCari = isPending ? LoaderCircle : Search;

  return (
    <div
      role="search"
      aria-label="Filter dan pencarian kategori"
      className="flex flex-col gap-3 rounded-xl border border-border-warm bg-surface p-3 md:rounded-none md:border-x-0 md:border-t-0 md:border-b md:p-4"
    >
      
     {/* Baris 1: Chip filter cepat berdasarkan status produk */}
      <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2">
        {STATUS_FILTER_OPTIONS.map((opsi) => {
          const aktif = status === opsi.value;
          const jumlah = jumlahPerStatus[opsi.value] ?? 0;

          return (
            <button
              key={opsi.value}
              type="button"
              aria-pressed={aktif}
              onClick={() => handleStatusChange(opsi.value)}
              className={cn(
                CONTROL,
                "inline-flex w-full items-center justify-center gap-1 rounded-lg border px-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 sm:w-auto sm:gap-2 sm:px-3.5 sm:text-sm",
                aktif
                  ? "border-primary bg-primary text-white hover:bg-primary-hover"
                  : "border-border-control bg-surface text-foreground hover:bg-admin",
              )}
            >
              <span>
                {opsi.value === "terisi" ? (
                  <>
                    Terisi<span className="sr-only sm:not-sr-only"> Produk</span>
                  </>
                ) : (
                  opsi.label
                )}
              </span>
              <span
                className={cn(
                  "inline-flex min-w-[18px] items-center justify-center rounded-md px-1 py-0.5 text-xs font-medium tabular-nums sm:min-w-5 sm:px-1.5",
                  aktif
                    ? "bg-primary-hover text-white"
                    : "bg-admin text-muted-foreground",
                )}
              >
                {jumlah}
              </span>
            </button>
          );
        })}
      </div>

      {/* Baris 2: Pencarian, Urutkan, dan Reset */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Label htmlFor="cari-kategori" className="sr-only">
            Cari nama atau slug kategori
          </Label>
          <IkonCari
            className={cn(
              "pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground",
              isPending && "animate-spin",
            )}
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <Input
            ref={inputRef}
            id="cari-kategori"
            type="search"
            defaultValue={cari}
            onChange={handleSearchChange}
            placeholder="Cari nama atau slug kategori..."
            className="h-11 bg-surface pl-10"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1 sm:w-56 sm:flex-none">
            <Label htmlFor="urutkan-kategori" className="sr-only">
              Urutkan kategori
            </Label>
            <Select value={sort} onValueChange={handleSortChange}>
              <SelectTrigger
                id="urutkan-kategori"
                aria-label="Urutkan kategori"
                className={cn(
                  CONTROL,
                  "w-full bg-surface px-3 text-foreground data-[size=default]:h-11",
                )}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <ArrowUpDown
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="shrink-0 text-muted-foreground"
                  />
                  <SelectValue>{labelSortAktif}</SelectValue>
                </span>
              </SelectTrigger>
              <SelectContent align="end">
                {SORT_OPTIONS.map((opsi) => (
                  <SelectItem key={opsi.value} value={opsi.value}>
                    {opsi.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {adaFilterAktif && (
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              className={cn(
                CONTROL,
                "shrink-0 border-border-control bg-surface px-3 text-foreground hover:bg-admin",
              )}
            >
              <RotateCcw size={16} strokeWidth={1.75} aria-hidden="true" />
              Reset
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}