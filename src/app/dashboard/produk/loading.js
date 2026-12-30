const SHIMMER = "animate-pulse rounded-lg bg-border-warm/70";

export default function Loading() {
  return (
    <div className="flex min-w-0 flex-col gap-4 pb-4 md:pb-0" aria-busy="true">
      <span className="sr-only" role="status">Memuat daftar produk...</span>

      <div className="hidden items-center justify-between gap-3 md:flex">
        <div className={`h-6 w-40 ${SHIMMER}`} />
        <div className={`h-11 w-40 ${SHIMMER}`} />
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-border-warm bg-surface p-3 md:flex-row">
        <div className={`h-11 md:flex-1 ${SHIMMER}`} />
        <div className={`h-11 md:w-48 ${SHIMMER}`} />
        <div className={`h-11 md:w-48 ${SHIMMER}`} />
      </div>

      <div className="grid gap-3 md:hidden">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col gap-3 rounded-xl border border-border-warm bg-surface p-4">
            <div className={`h-11 w-2/3 ${SHIMMER}`} />
            <div className={`h-4 w-full ${SHIMMER}`} />
            <div className={`h-11 w-full ${SHIMMER}`} />
          </div>
        ))}
      </div>

      <div className="hidden overflow-hidden rounded-xl border border-border-warm bg-surface md:block">
        <div className="h-10 border-b border-border-warm bg-admin" />
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-6 border-b border-border-warm px-4 py-3 last:border-b-0">
            <div className={`size-11 ${SHIMMER}`} />
            <div className={`h-4 w-40 ${SHIMMER}`} />
            <div className={`h-4 flex-1 ${SHIMMER}`} />
            <div className={`h-11 w-40 ${SHIMMER}`} />
          </div>
        ))}
      </div>
    </div>
  );
}