import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function SkeletonBar({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-border-warm/60", className)}
    />
  );
}

const KPI_PLACEHOLDERS = [0, 1, 2, 3];
const ROW_PLACEHOLDERS = [0, 1, 2, 3, 4];
const CARD_PLACEHOLDERS = [0, 1, 2, 3];
const PAGE_PLACEHOLDERS = [0, 1, 2, 3, 4];

export default function LoadingKategori() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      className="flex flex-col gap-4 pb-20 md:pb-0"
    >
      <span className="sr-only">Memuat daftar kategori...</span>

      {/* Header Halaman */}
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <SkeletonBar className="h-8 w-48" />
          <SkeletonBar className="h-4 w-72 max-w-full" />
        </div>
        <SkeletonBar className="hidden h-11 w-40 shrink-0 rounded-lg md:block" />
      </div>

      {/* Ringkasan KPI */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {KPI_PLACEHOLDERS.map((item) => (
          <Card
            key={item}
            className="gap-2 rounded-xl border border-border-warm bg-surface p-4 shadow-none ring-0"
          >
            <div className="flex items-start justify-between gap-2">
              <SkeletonBar className="h-3.5 w-24" />
              <SkeletonBar className="size-9 shrink-0 rounded-lg" />
            </div>
            <SkeletonBar className="h-8 w-20" />
            <SkeletonBar className="h-3.5 w-32 max-w-full" />
          </Card>
        ))}
      </div>

      {/* Toolbar Pencarian, Chip Mobile, Urutkan & Filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-border-warm bg-surface p-3 md:flex-row md:items-center md:gap-2">
        <SkeletonBar className="h-11 w-full rounded-lg md:flex-1" />

        <div className="flex items-center justify-between gap-2 md:shrink-0 md:justify-end">
          <div className="flex items-center gap-2 md:hidden">
            <SkeletonBar className="h-11 w-28 rounded-full" />
            <SkeletonBar className="h-11 w-20 rounded-full" />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <SkeletonBar className="h-11 w-11 rounded-lg md:w-28" />
            <SkeletonBar className="h-11 w-11 rounded-lg md:w-24" />
          </div>
        </div>
      </div>

      {/* Daftar Kategori + Paginasi */}
      <div className="flex flex-col gap-3 md:gap-4">
        {/* Tabel Desktop (7 Kolom: No, Nama, Slug, Deskripsi, Urutan, Jumlah Produk, Aksi) */}
        <Card className="hidden gap-0 overflow-hidden rounded-xl border border-border-warm bg-surface p-0 shadow-none ring-0 md:block">
          <div className="grid grid-cols-[3rem_minmax(10rem,1.2fr)_minmax(8rem,0.9fr)_minmax(13rem,1.6fr)_5rem_8rem_8.5rem] items-center gap-4 border-b border-border-warm bg-admin px-4 py-3">
            <SkeletonBar className="mx-auto h-3.5 w-6" />
            <SkeletonBar className="h-3.5 w-28" />
            <SkeletonBar className="h-3.5 w-14" />
            <SkeletonBar className="h-3.5 w-32" />
            <SkeletonBar className="mx-auto h-3.5 w-12" />
            <SkeletonBar className="h-3.5 w-24" />
            <SkeletonBar className="ml-auto h-3.5 w-10" />
          </div>

          <div className="divide-y divide-border-warm">
            {ROW_PLACEHOLDERS.map((row) => (
              <div
                key={row}
                className="grid grid-cols-[3rem_minmax(10rem,1.2fr)_minmax(8rem,0.9fr)_minmax(13rem,1.6fr)_5rem_8rem_8.5rem] items-center gap-4 px-4 py-3"
              >
                <SkeletonBar className="mx-auto h-4 w-5" />
                <SkeletonBar className="h-4 w-36 max-w-full" />
                <SkeletonBar className="h-6 w-24 rounded-full" />
                <div className="space-y-1.5">
                  <SkeletonBar className="h-3.5 w-full" />
                  <SkeletonBar className="h-3.5 w-3/4" />
                </div>
                <SkeletonBar className="mx-auto h-4 w-6" />
                <SkeletonBar className="h-6 w-20 rounded-full" />
                <div className="flex items-center justify-end gap-2">
                  <SkeletonBar className="h-11 w-20 rounded-lg" />
                  <SkeletonBar className="size-11 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Daftar Kartu Mobile */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {CARD_PLACEHOLDERS.map((card) => (
            <Card
              key={card}
              className="gap-3 rounded-xl border border-border-warm bg-surface p-4 shadow-none ring-0"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 space-y-2">
                  <SkeletonBar className="h-5 w-40" />
                  <SkeletonBar className="h-5 w-24 rounded-full" />
                </div>
                <SkeletonBar className="h-6 w-24 shrink-0 rounded-full" />
              </div>

              <div className="space-y-1.5">
                <SkeletonBar className="h-4 w-full" />
                <SkeletonBar className="h-4 w-4/5" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <SkeletonBar className="h-3 w-12" />
                  <SkeletonBar className="h-4 w-8" />
                </div>
                <div className="space-y-1.5">
                  <SkeletonBar className="h-3 w-20" />
                  <SkeletonBar className="h-4 w-16" />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-border-warm pt-3">
                <SkeletonBar className="h-11 w-20 rounded-lg" />
                <SkeletonBar className="h-11 w-24 rounded-lg" />
              </div>
            </Card>
          ))}
        </div>

        {/* Kartu Paginasi */}
        <Card className="flex-col items-center justify-between gap-3 rounded-xl border border-border-warm bg-surface px-4 py-3 shadow-none ring-0 md:flex-row">
          <SkeletonBar className="h-4 w-48" />
          <div className="flex items-center gap-2">
            {PAGE_PLACEHOLDERS.map((item) => (
              <SkeletonBar key={item} className="size-11 rounded-lg" />
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
