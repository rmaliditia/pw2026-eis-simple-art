const SHIMMER = "animate-pulse rounded-lg bg-border-warm/70";

export default function Loading() {
  return (
    <div className="min-h-full min-w-0 bg-admin" aria-busy="true">
      <span className="sr-only" role="status">Memuat daftar kategori...</span>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-warm bg-surface px-4 py-3 sm:px-6 lg:px-8">
        <div className={`h-8 w-44 ${SHIMMER}`} />
        <div className={`h-11 w-40 ${SHIMMER}`} />
      </div>

      <div className="flex flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
        <div className="rounded-xl border border-border-warm bg-surface p-3">
          <div className={`h-11 ${SHIMMER}`} />
        </div>

        {/* Mobile: meniru kartu */}
        <div className="grid gap-3 md:hidden">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col gap-3 rounded-xl border border-border-warm bg-surface p-4">
              <div className={`h-5 w-1/2 ${SHIMMER}`} />
              <div className={`h-4 w-full ${SHIMMER}`} />
              <div className={`h-11 w-full ${SHIMMER}`} />
            </div>
          ))}
        </div>

        {/* Desktop: meniru baris tabel */}
        <div className="hidden overflow-hidden rounded-xl border border-border-warm bg-surface md:block">
          <div className="h-10 border-b border-border-warm bg-admin" />
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-6 border-b border-border-warm px-4 py-3 last:border-b-0">
              <div className={`h-4 w-8 ${SHIMMER}`} />
              <div className={`h-4 w-32 ${SHIMMER}`} />
              <div className={`h-4 flex-1 ${SHIMMER}`} />
              <div className={`h-11 w-40 ${SHIMMER}`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}