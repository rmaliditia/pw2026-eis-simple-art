const SHIMMER = "animate-pulse rounded-lg bg-border-warm/70";

export default function Loading() {
  return (
    <div className="flex min-w-0 flex-col gap-4 pb-4 md:pb-0" aria-busy="true">
      <span className="sr-only" role="status">Memuat daftar kategori...</span>

      {/* Desktop/Tablet: meniru baris judul & tombol */}
      <div className="hidden items-center justify-between gap-3 md:flex">
        <div className={`h-6 w-48 ${SHIMMER}`} />
        <div className={`h-11 w-40 ${SHIMMER}`} />
      </div>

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

      {/* Mobile: meniru FAB kanan bawah */}
      <div
        aria-hidden="true"
        className="fixed right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-30 size-14 animate-pulse rounded-full bg-border-warm/90 md:hidden"
      />
    </div>
  );
}