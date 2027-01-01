const SHIMMER = "animate-pulse rounded-lg bg-border-warm/70";

export default function Loading() {
  return (
    <div className="flex min-w-0 flex-col gap-5 pb-4 md:pb-0" aria-busy="true">
      <span className="sr-only" role="status">
        Memuat daftar produk...
      </span>

      {/* Page Header */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-4">
        <div className="flex flex-col gap-1.5">
          <div className={`h-7 w-40 ${SHIMMER}`} />
          <div className={`h-4 w-72 max-w-full ${SHIMMER}`} />
        </div>
        <div className={`hidden h-11 w-40 shrink-0 md:block ${SHIMMER}`} />
      </div>

      {/* 4 Card KPI Produk */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="flex flex-col gap-2 rounded-xl border border-border-warm bg-surface p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className={`h-4 w-24 max-w-full ${SHIMMER}`} />
              <div className={`size-9 shrink-0 ${SHIMMER}`} />
            </div>
            <div className={`h-8 w-16 ${SHIMMER}`} />
            <div className={`h-3.5 w-32 max-w-full ${SHIMMER}`} />
          </div>
        ))}
      </div>

      {/* Toolbar Pencarian, Chip Cepat Mobile, Urutkan & Filter */}
      <div className="flex flex-col gap-3 rounded-xl border border-border-warm bg-surface p-3 md:flex-row md:items-center md:gap-2">
        <div className={`h-11 w-full md:flex-1 ${SHIMMER}`} />

        <div className="flex min-w-0 items-center justify-between gap-2 md:shrink-0 md:justify-end">
          {/* Mobile: 4 chip cepat di kiri */}
          <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden md:hidden">
            <div className={`h-11 w-16 shrink-0 rounded-full ${SHIMMER}`} />
            <div className={`h-11 w-20 shrink-0 rounded-full ${SHIMMER}`} />
            <div className={`h-11 w-20 shrink-0 rounded-full ${SHIMMER}`} />
            <div className={`h-11 w-24 shrink-0 rounded-full ${SHIMMER}`} />
          </div>

          {/* Kanan: tombol Urutkan & Filter */}
          <div className="flex shrink-0 items-center gap-2">
            <div className={`h-11 w-11 md:w-28 ${SHIMMER}`} />
            <div className={`h-11 w-11 md:w-24 ${SHIMMER}`} />
          </div>
        </div>
      </div>

      {/* Konten Daftar Produk */}
      <div className="flex min-w-0 flex-col gap-3">
        {/* Mobile: meniru kartu ProductCardList */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex flex-col gap-3 rounded-xl border border-border-warm bg-surface p-4"
            >
              <div className="flex items-start gap-3">
                <div className={`size-11 shrink-0 ${SHIMMER}`} />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className={`h-5 w-3/4 ${SHIMMER}`} />
                  <div className={`h-3 w-20 ${SHIMMER}`} />
                  <div className={`h-5 w-20 rounded-full ${SHIMMER}`} />
                </div>
                <div className={`h-5 w-14 shrink-0 rounded-full ${SHIMMER}`} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <div className={`h-3 w-10 ${SHIMMER}`} />
                  <div className={`h-4 w-24 ${SHIMMER}`} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className={`h-3 w-8 ${SHIMMER}`} />
                  <div className={`h-5 w-12 rounded-full ${SHIMMER}`} />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-border-warm pt-3">
                <div className={`h-11 w-20 ${SHIMMER}`} />
                <div className={`h-11 w-24 ${SHIMMER}`} />
              </div>
            </div>
          ))}
        </div>

        {/* Desktop: meniru 7 kolom tabel ProductTable (termasuk No) */}
        <div className="hidden overflow-hidden rounded-xl border border-border-warm bg-surface md:block">
          <div className="h-11 border-b border-border-warm bg-admin" />
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="flex items-center gap-4 border-b border-border-warm px-4 py-3 last:border-b-0 lg:gap-6"
            >
              <div className={`h-4 w-6 shrink-0 ${SHIMMER}`} />
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <div className={`size-11 shrink-0 ${SHIMMER}`} />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className={`h-4 w-40 max-w-full ${SHIMMER}`} />
                  <div className={`h-5 w-20 rounded-full ${SHIMMER}`} />
                </div>
              </div>
              <div className={`h-5 w-20 shrink-0 rounded-full ${SHIMMER}`} />
              <div className={`h-4 w-20 shrink-0 lg:w-24 ${SHIMMER}`} />
              <div
                className={`h-6 w-12 shrink-0 rounded-full lg:w-14 ${SHIMMER}`}
              />
              <div className={`h-5 w-16 shrink-0 rounded-full ${SHIMMER}`} />
              <div className="flex shrink-0 items-center gap-2">
                <div className={`h-11 w-20 ${SHIMMER}`} />
                <div className={`size-11 ${SHIMMER}`} />
              </div>
            </div>
          ))}
        </div>

        {/* Footer Pagination */}
        <div className="flex flex-col items-center gap-3 rounded-xl border border-border-warm bg-surface px-4 py-3 md:flex-row md:flex-wrap md:justify-between">
          <div className={`h-4 w-44 max-w-full ${SHIMMER}`} />
          <div className="flex flex-wrap items-center justify-center gap-2 md:justify-end">
            <div className={`size-11 ${SHIMMER}`} />
            <div className={`size-11 ${SHIMMER}`} />
            <div className={`size-11 ${SHIMMER}`} />
            <div className={`size-11 ${SHIMMER}`} />
          </div>
        </div>
      </div>

      {/* Mobile: meniru FAB kanan bawah */}
      <div
        aria-hidden="true"
        className="fixed right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-30 size-14 animate-pulse rounded-full bg-border-warm/90 md:hidden"
      />
    </div>
  );
}
