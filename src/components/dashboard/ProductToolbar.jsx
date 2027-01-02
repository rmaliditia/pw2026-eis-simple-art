"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import ProductFilterSheet from "./ProductFilterSheet";
import ProductSortSheet from "./ProductSortSheet";
import { CONTROL, hrefProduk, isAlatBahan } from "./productUtils";

const DEBOUNCE_CARI_MS = 300;
const MAX_CARI = 100;

function rapikanCari(teks) {
  return String(teks ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, MAX_CARI);
}

export default function ProductToolbar({
  filter,
  daftarKategori = [],
  indexProduk = null,
  totalProduk = 0,
}) {
  const router = useRouter();
  const searchId = useId();
  const searchInputRef = useRef(null);
  const [isPending, startTransition] = useTransition();

  const [cari, setCari] = useState(filter.cari);
  const [prevFilterCari, setPrevFilterCari] = useState(filter.cari);
  const [antreanCari, setAntreanCari] = useState([]);

  // Sinkronkan input saat URL berubah dari luar (mis. Reset Filter / tombol Back)
  // tanpa menimpa ketikan yang baru dikirim oleh debounce
  if (filter.cari !== prevFilterCari) {
    setPrevFilterCari(filter.cari);
    const idx = antreanCari.indexOf(filter.cari);
    if (idx >= 0) {
      setAntreanCari(antreanCari.slice(idx + 1));
    } else {
      setCari(filter.cari);
      if (antreanCari.length > 0) setAntreanCari([]);
    }
  }

  useEffect(() => {
    const bersih = rapikanCari(cari);
    if (bersih === filter.cari) return;
    if (antreanCari[antreanCari.length - 1] === bersih) return;

    const timer = setTimeout(() => {
      setAntreanCari((lama) =>
        lama[lama.length - 1] === bersih ? lama : [...lama, bersih],
      );
      startTransition(() => {
        router.replace(
          hrefProduk({
            cari: bersih,
            kategori: filter.kategori,
            status: filter.status,
            stok: filter.stok,
            handmade: filter.handmade,
            bisaCustom: filter.bisaCustom,
            po: filter.po,
            minHarga: filter.minHarga,
            maxHarga: filter.maxHarga,
            sort: filter.sort,
            page: 1,
          }),
          { scroll: false },
        );
      });
    }, DEBOUNCE_CARI_MS);

    return () => clearTimeout(timer);
  }, [
    antreanCari,
    cari,
    filter.bisaCustom,
    filter.cari,
    filter.handmade,
    filter.kategori,
    filter.maxHarga,
    filter.minHarga,
    filter.po,
    filter.sort,
    filter.status,
    filter.stok,
    router,
  ]);

  function navigasi(perubahan) {
    startTransition(() => {
      router.push(
        hrefProduk({
          ...filter,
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
    if (bersih === filter.cari) return;

    setAntreanCari((lama) =>
      lama[lama.length - 1] === bersih ? lama : [...lama, bersih],
    );
    startTransition(() => {
      router.replace(
        hrefProduk({
          ...filter,
          cari: bersih,
          page: 1,
        }),
        { scroll: false },
      );
    });
  }

  function handleClearCari() {
    setCari("");
    searchInputRef.current?.focus();

    if (filter.cari !== "") {
      setAntreanCari((lama) =>
        lama[lama.length - 1] === "" ? lama : [...lama, ""],
      );
      startTransition(() => {
        router.replace(
          hrefProduk({
            ...filter,
            cari: "",
            page: 1,
          }),
          { scroll: false },
        );
      });
    }
  }

  const kategoriAlatBahan = isAlatBahan({ slug: filter.kategori });

  const chipCepat = [
    {
      id: "habis",
      label: "Habis",
      aktif: filter.stok === "habis",
      disabled: false,
      onClick: () => navigasi({ stok: filter.stok === "habis" ? "" : "habis" }),
    },
    {
      id: "menipis",
      label: "Menipis",
      aktif: filter.stok === "menipis",
      disabled: false,
      onClick: () =>
        navigasi({ stok: filter.stok === "menipis" ? "" : "menipis" }),
    },
    {
      id: "nonaktif",
      label: "Non-aktif",
      aktif: filter.status === "nonaktif",
      disabled: false,
      onClick: () =>
        navigasi({ status: filter.status === "nonaktif" ? "" : "nonaktif" }),
    },
    {
      id: "bisaCustom",
      label: "Bisa Custom",
      aktif: filter.bisaCustom === "true",
      disabled: kategoriAlatBahan,
      title: kategoriAlatBahan
        ? "Tidak tersedia untuk kategori Alat & Bahan"
        : undefined,
      onClick: () => {
        const nextCustom = filter.bisaCustom === "true" ? "" : "true";
        navigasi({
          bisaCustom: nextCustom,
          handmade:
            nextCustom === "true" && filter.handmade === "false"
              ? ""
              : filter.handmade,
        });
      },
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
          Cari produk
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
          placeholder="Cari nama atau deskripsi produk..."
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
          aria-label="Filter cepat produk"
          className="-m-1 flex min-w-0 flex-1 items-center gap-2 overflow-x-auto p-1 [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden"
        >
          {chipCepat.map((chip) => (
            <button
              key={chip.id}
              type="button"
              disabled={chip.disabled || isPending}
              title={chip.title}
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
          <ProductSortSheet
            sort={filter.sort}
            disabled={isPending}
            onApply={(sort) => navigasi({ sort })}
          />
          <ProductFilterSheet
            filter={filter}
            daftarKategori={daftarKategori}
            indexProduk={indexProduk}
            totalProduk={totalProduk}
            disabled={isPending}
            onApply={(filterBaru) => navigasi(filterBaru)}
          />
        </div>
      </div>
    </div>
  );
}
