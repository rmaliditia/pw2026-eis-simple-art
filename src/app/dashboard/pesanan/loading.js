const SHIMMER = "animate-pulse rounded-lg bg-border-warm/70";

export default function Loading() {
  return (
    <div className="flex min-w-0 flex-col gap-5 pb-4 md:pb-0" aria-busy="true">
      <span className="sr-only" role="status">
        Memuat daftar pesanan...
      </span>

      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-4">
        <div className="flex flex-col gap-1.5">
          <div className={`h-7 w-44 ${SHIMMER}`} />
          <div className={`h-4 w-80 max-w-full ${SHIMMER}`} />
        </div>
        <div className={`hidden h-11 w-32 shrink-0 md:block ${SHIMMER}`} />
      </div>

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

      <div className="flex flex-col gap-3 rounded-xl border border-border-warm bg-surface p-3 md:flex-row md:items-center md:gap-2">
        <div className={`h-11 w-full md:flex-1 ${SHIMMER}`} />
        <div className="flex items-center gap-2 overflow-hidden">
          <div className={`h-11 w-24 shrink-0 rounded-full ${SHIMMER}`} />
          <div className={`h-11 w-24 shrink-0 rounded-full ${SHIMMER}`} />
          <div className={`h-11 w-24 shrink-0 rounded-full ${SHIMMER}`} />
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex flex-col gap-3 rounded-xl border border-border-warm bg-surface p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className={`h-5 w-36 ${SHIMMER}`} />
                  <div className={`h-4 w-28 ${SHIMMER}`} />
                </div>
                <div className={`h-6 w-24 shrink-0 rounded-full ${SHIMMER}`} />
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-border-warm pt-3">
                <div className={`h-11 w-24 ${SHIMMER}`} />
                <div className={`h-11 w-28 ${SHIMMER}`} />
              </div>
            </div>
          ))}
        </div>

        <div className="hidden overflow-hidden rounded-xl border border-border-warm bg-surface md:block">
          <div className="h-11 border-b border-border-warm bg-admin" />
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="flex items-center gap-4 border-b border-border-warm px-4 py-3 last:border-b-0 lg:gap-6"
            >
              <div className={`h-4 w-6 shrink-0 ${SHIMMER}`} />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className={`h-4 w-36 ${SHIMMER}`} />
                <div className={`h-3 w-28 ${SHIMMER}`} />
              </div>
              <div className={`h-6 w-24 shrink-0 rounded-full ${SHIMMER}`} />
              <div className={`h-4 w-24 shrink-0 ${SHIMMER}`} />
              <div className={`h-4 w-28 shrink-0 ${SHIMMER}`} />
              <div className="flex shrink-0 items-center gap-2">
                <div className={`h-11 w-20 ${SHIMMER}`} />
                <div className={`h-11 w-28 ${SHIMMER}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
