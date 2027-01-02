"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import OrderFilterSheet from "./OrderFilterSheet";
import OrderSortSheet from "./OrderSortSheet";
import { CONTROL, hrefPesanan, MAX_CARI_PESANAN } from "./orderUtils";

const DEBOUNCE_CARI_MS = 300;

function rapikanCari(teks) {
  return String(teks ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, MAX_CARI_PESANAN);
}

export default function OrderToolbar({
  filter,
  indexPesanan = null,
  totalPesanan = 0,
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
          hrefPesanan({
            cari: bersih,
            status: filter.status,
            periode: filter.periode,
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
    filter.cari,
    filter.periode,
    filter.sort,
    filter.status,
    router,
  ]);

  function navigasi(perubahan) {
    startTransition(() => {
      router.push(
        hrefPesanan({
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
        hrefPesanan({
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
          hrefPesanan({
            ...filter,
            cari: "",
            page: 1,
          }),
          { scroll: false },
        );
      });
    }
  }

  const chipCepat = [
    {
      id: "lunas",
      label: "Lunas",
      aktif: filter.status === "LUNAS",
      onClick: () =>
        navigasi({ status: filter.status === "LUNAS" ? "" : "LUNAS" }),
    },
    {
      id: "dikemas",
      label: "Dikemas",
      aktif: filter.status === "DIKEMAS",
      onClick: () =>
        navigasi({ status: filter.status === "DIKEMAS" ? "" : "DIKEMAS" }),
    },
    {
      id: "dikirim",
      label: "Dikirim",
      aktif: filter.status === "DIKIRIM",
      onClick: () =>
        navigasi({ status: filter.status === "DIKIRIM" ? "" : "DIKIRIM" }),
    },
    {
      id: "menunggu",
      label: "Menunggu Bayar",
      aktif: filter.status === "MENUNGGU_PEMBAYARAN",
      onClick: () =>
        navigasi({
          status:
            filter.status === "MENUNGGU_PEMBAYARAN"
              ? ""
              : "MENUNGGU_PEMBAYARAN",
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
          Cari pesanan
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
          maxLength={MAX_CARI_PESANAN}
          onChange={(event) => setCari(event.target.value)}
          placeholder="Cari kode pesanan, nama penerima, atau nomor resi..."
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
          aria-label="Filter cepat pesanan"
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
          <OrderSortSheet
            sort={filter.sort}
            disabled={isPending}
            onApply={(sort) => navigasi({ sort })}
          />
          <OrderFilterSheet
            filter={filter}
            indexPesanan={indexPesanan}
            totalPesanan={totalPesanan}
            disabled={isPending}
            onApply={(filterBaru) => navigasi(filterBaru)}
          />
        </div>
      </div>
    </div>
  );
}
