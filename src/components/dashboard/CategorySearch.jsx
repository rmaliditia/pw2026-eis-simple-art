"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import CategoryFilterSheet from "./CategoryFilterSheet";
import CategorySortSheet from "./CategorySortSheet";
import {
  CONTROL,
  DEFAULT_SORT,
  DEFAULT_STATUS_FILTER,
  hrefKategori,
} from "./categoryUtils";

const DEBOUNCE_CARI_MS = 300;
const MAX_CARI = 100;

function rapikanCari(teks) {
  return String(teks ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, MAX_CARI);
}

export default function CategorySearch({
  cari: cariUrl = "",
  status = DEFAULT_STATUS_FILTER,
  sort = DEFAULT_SORT,
  summary = null,
}) {
  const router = useRouter();
  const searchId = useId();
  const searchInputRef = useRef(null);
  const [isPending, startTransition] = useTransition();

  const [cari, setCari] = useState(cariUrl);
  const [prevCariUrl, setPrevCariUrl] = useState(cariUrl);
  const [antreanCari, setAntreanCari] = useState([]);

  // Sinkronkan input saat URL berubah dari luar (mis. Reset Filter / tombol Back)
  // tanpa menimpa ketikan yang baru dikirim oleh debounce
  if (cariUrl !== prevCariUrl) {
    setPrevCariUrl(cariUrl);
    const idx = antreanCari.indexOf(cariUrl);
    if (idx >= 0) {
      setAntreanCari(antreanCari.slice(idx + 1));
    } else {
      setCari(cariUrl);
      if (antreanCari.length > 0) setAntreanCari([]);
    }
  }

  useEffect(() => {
    const bersih = rapikanCari(cari);
    if (bersih === cariUrl) return;
    if (antreanCari[antreanCari.length - 1] === bersih) return;

    const timer = setTimeout(() => {
      setAntreanCari((lama) =>
        lama[lama.length - 1] === bersih ? lama : [...lama, bersih],
      );
      startTransition(() => {
        router.replace(
          hrefKategori({
            cari: bersih,
            status,
            sort,
            page: 1,
          }),
          { scroll: false },
        );
      });
    }, DEBOUNCE_CARI_MS);

    return () => clearTimeout(timer);
  }, [antreanCari, cari, cariUrl, router, sort, status]);

  function navigasi(perubahan) {
    startTransition(() => {
      router.push(
        hrefKategori({
          cari: cariUrl,
          status,
          sort,
          ...perubahan,
          page: 1,
        }),
        { scroll: false },
      );
    });
  }

  function handleSubmitCari(event) {
    event.preventDefault();
    const bersih = rapikanCari(cari);
    if (bersih === cariUrl) return;

    setAntreanCari((lama) =>
      lama[lama.length - 1] === bersih ? lama : [...lama, bersih],
    );
    startTransition(() => {
      router.replace(
        hrefKategori({
          cari: bersih,
          status,
          sort,
          page: 1,
        }),
        { scroll: false },
      );
    });
  }

  function handleClearCari() {
    setCari("");
    searchInputRef.current?.focus();

    if (cariUrl !== "") {
      setAntreanCari((lama) =>
        lama[lama.length - 1] === "" ? lama : [...lama, ""],
      );
      startTransition(() => {
        router.replace(
          hrefKategori({
            cari: "",
            status,
            sort,
            page: 1,
          }),
          { scroll: false },
        );
      });
    }
  }

  const chipCepat = [
    {
      id: "terisi",
      label: "Terisi Produk",
      aktif: status === "terisi",
      onClick: () =>
        navigasi({
          status: status === "terisi" ? DEFAULT_STATUS_FILTER : "terisi",
        }),
    },
    {
      id: "kosong",
      label: "Kosong",
      aktif: status === "kosong",
      onClick: () =>
        navigasi({
          status: status === "kosong" ? DEFAULT_STATUS_FILTER : "kosong",
        }),
    },
  ];

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border-warm bg-surface p-3 md:flex-row md:items-center md:gap-2">
      {/* Baris 1 (Mobile) / Kiri (Desktop): Pencarian */}
      <form
        role="search"
        onSubmit={handleSubmitCari}
        className="relative min-w-0 md:flex-1"
      >
        <label htmlFor={searchId} className="sr-only">
          Cari nama atau slug kategori
        </label>
        <Search
          size={16}
          strokeWidth={1.75}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          ref={searchInputRef}
          id={searchId}
          type="search"
          value={cari}
          maxLength={MAX_CARI}
          onChange={(event) => setCari(event.target.value)}
          placeholder="Cari nama atau slug kategori..."
          className="h-11 min-h-11 w-full rounded-lg border-border-control bg-surface pr-11 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-search-cancel-button]:hidden"
        />
        {cari && (
          <button
            type="button"
            onClick={handleClearCari}
            aria-label="Hapus pencarian"
            title="Hapus pencarian"
            className="absolute top-1/2 right-0 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <X size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>
        )}
      </form>

      {/* Baris 2 (Mobile): Chip cepat di kiri + Urutkan & Filter di kanan */}
      {/* Desktop: hanya tombol Urutkan & Filter di kanan search bar */}
      <div className="flex min-w-0 items-center justify-between gap-2 md:shrink-0 md:justify-end">
        <div
          role="group"
          aria-label="Filter cepat kategori"
          className="-m-1 flex min-w-0 flex-1 items-center gap-2 overflow-x-auto p-1 [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden"
        >
          {chipCepat.map((chip) => (
            <button
              key={chip.id}
              type="button"
              disabled={isPending}
              aria-pressed={chip.aktif}
              onClick={chip.onClick}
              className={cn(
                CONTROL,
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-45",
                chip.aktif
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border-control bg-surface text-foreground hover:border-primary hover:text-primary",
              )}
            >
              {chip.aktif && (
                <Check
                  size={14}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="shrink-0"
                />
              )}
              <span>{chip.label}</span>
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <CategorySortSheet
            sort={sort}
            disabled={isPending}
            onApply={(sortBaru) => navigasi({ sort: sortBaru })}
          />
          <CategoryFilterSheet
            status={status}
            cari={cariUrl}
            summary={summary}
            disabled={isPending}
            onApply={(statusBaru) => navigasi({ status: statusBaru })}
          />
        </div>
      </div>
    </div>
  );
}
