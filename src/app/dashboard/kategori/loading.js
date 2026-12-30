const SHIMMER = "animate-pulse rounded-lg bg-border-warm/70";

export default function Loading() {
  return (
    <div className="flex min-w-0 flex-col gap-5 pb-4 md:pb-0" aria-busy="true">
      <span className="sr-only" role="status">
        Memuat daftar kategori...
      </span>

      {/* Page Header */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1.5">
          <div className={`h-7 w-32 ${SHIMMER}`} />
          <div className={`h-4 w-64 max-w-full ${SHIMMER}`} />
        </div>
        <div className={`hidden h-11 w-40 md:block ${SHIMMER}`} />
      </div>

      {/* 4 Kartu KPI */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="flex flex-col gap-3 rounded-xl border border-border-warm bg-surface p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className={`h-3.5 w-24 ${SHIMMER}`} />
              <div className={`size-9 rounded-lg ${SHIMMER}`} />
            </div>
            <div className={`h-7 w-16 ${SHIMMER}`} />
            <div className={`h-3 w-32 max-w-full ${SHIMMER}`} />
          </div>
        ))}
      </div>

      {/* Kontainer Toolbar + Daftar */}
      <div className="flex flex-col gap-3 md:gap-0 md:overflow-hidden md:rounded-xl md:border md:border-border-warm md:bg-surface">
        {/* Toolbar Filter, Search & Sort */}
        <div className="flex flex-col gap-3 rounded-xl border border-border-warm bg-surface p-3 md:rounded-none md:border-x-0 md:border-t-0 md:border-b md:p-4">
          <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
            <div className={`h-11 sm:w-24 ${SHIMMER}`} />
            <div className={`h-11 sm:w-32 ${SHIMMER}`} />
            <div className={`h-11 sm:w-24 ${SHIMMER}`} />
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className={`h-11 flex-1 ${SHIMMER}`} />
            <div className={`h-11 w-full sm:w-52 ${SHIMMER}`} />
          </div>
        </div>

        {/* Mobile: meniru kartu */}
        <div className="grid gap-3 md:hidden">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex flex-col gap-3 rounded-xl border border-border-warm bg-surface p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className={`h-5 w-1/2 ${SHIMMER}`} />
                <div className={`h-5 w-20 rounded-full ${SHIMMER}`} />
              </div>
              <div className={`h-4 w-full ${SHIMMER}`} />
              <div className="flex items-center justify-between border-t border-border-warm pt-3">
                <div className={`h-6 w-20 rounded-full ${SHIMMER}`} />
                <div className="flex gap-2">
                  <div className={`size-11 ${SHIMMER}`} />
                  <div className={`size-11 ${SHIMMER}`} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop: meniru baris tabel */}
        <div className="hidden md:block">
          <div className="h-11 border-b border-border-warm bg-admin" />
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="flex items-center gap-6 border-b border-border-warm px-4 py-3 last:border-b-0"
            >
              <div className={`h-4 w-8 ${SHIMMER}`} />
              <div className={`h-4 w-32 ${SHIMMER}`} />
              <div className={`h-5 w-24 rounded-full ${SHIMMER}`} />
              <div className={`h-4 flex-1 ${SHIMMER}`} />
              <div className={`h-6 w-20 rounded-full ${SHIMMER}`} />
              <div className="flex gap-2">
                <div className={`size-11 ${SHIMMER}`} />
                <div className={`size-11 ${SHIMMER}`} />
              </div>
            </div>
          ))}
        </div>

        {/* Footer Pagination */}
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border-warm bg-surface px-4 py-3 md:rounded-none md:border-x-0 md:border-t md:border-b-0">
          <div className={`h-4 w-44 ${SHIMMER}`} />
          <div className="flex gap-2">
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