export default function EditProfilLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Memuat form edit profil"
      className="mx-auto w-full max-w-lg px-4 py-6 sm:px-6 lg:px-8"
    >
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="size-11 shrink-0 animate-pulse rounded-lg bg-[var(--border-warm)]/70" />
          <div className="space-y-2">
            <div className="h-6 w-32 animate-pulse rounded-md bg-[var(--border-warm)]/70" />
            <div className="h-4 w-56 animate-pulse rounded-md bg-[var(--border-warm)]/60" />
          </div>
        </div>

        <div className="space-y-5 rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="h-28 w-full animate-pulse rounded-xl bg-[var(--border-warm)]/50" />
          <div className="space-y-2">
            <div className="h-4 w-28 animate-pulse rounded-md bg-[var(--border-warm)]/60" />
            <div className="h-11 w-full animate-pulse rounded-lg bg-[var(--border-warm)]/50" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-24 animate-pulse rounded-md bg-[var(--border-warm)]/60" />
            <div className="h-11 w-full animate-pulse rounded-lg bg-[var(--border-warm)]/50" />
          </div>
          <div className="space-y-2">
            <div className="h-4 w-36 animate-pulse rounded-md bg-[var(--border-warm)]/60" />
            <div className="h-11 w-full animate-pulse rounded-lg bg-[var(--border-warm)]/50" />
          </div>
          <div className="h-11 w-full animate-pulse rounded-lg bg-[var(--border-warm)]/70" />
        </div>
      </div>
    </main>
  );
}
