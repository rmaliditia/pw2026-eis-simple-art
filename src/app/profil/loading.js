export default function ProfilLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Memuat halaman profil"
      className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 lg:px-8"
    >
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="h-7 w-36 animate-pulse rounded-lg bg-[var(--border-warm)]/70" />
          <div className="h-4 w-64 animate-pulse rounded-lg bg-[var(--border-warm)]/60" />
        </div>

        {/* Skeleton Kartu Ringkasan */}
        <div className="flex items-center gap-4 rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] p-5">
          <div className="size-16 shrink-0 animate-pulse rounded-full bg-[var(--border-warm)]/70" />
          <div className="flex-1 space-y-2">
            <div className="h-5 w-44 animate-pulse rounded-md bg-[var(--border-warm)]/70" />
            <div className="h-4 w-52 animate-pulse rounded-md bg-[var(--border-warm)]/60" />
            <div className="h-3.5 w-36 animate-pulse rounded-md bg-[var(--border-warm)]/50" />
          </div>
        </div>

        {/* Skeleton Edit Profil */}
        <div className="h-16 w-full animate-pulse rounded-xl border border-[var(--border-warm)] bg-[var(--surface)]" />

        {/* Skeleton Aktivitas & Pengelolaan */}
        <div className="space-y-2">
          <div className="h-3.5 w-40 animate-pulse rounded-md bg-[var(--border-warm)]/60" />
          <div className="h-28 w-full animate-pulse rounded-xl border border-[var(--border-warm)] bg-[var(--surface)]" />
        </div>

        {/* Skeleton Keluar */}
        <div className="h-16 w-full animate-pulse rounded-xl border border-[var(--border-warm)] bg-[var(--surface)]" />
      </div>
    </main>
  );
}
