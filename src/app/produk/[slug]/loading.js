export default function ProductDetailLoading() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-4 h-4 w-56 animate-pulse rounded bg-[var(--border-warm)]/60" />

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="aspect-square w-full animate-pulse rounded-xl bg-[var(--border-warm)]/60" />
          <div className="grid grid-cols-4 gap-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="aspect-square animate-pulse rounded-lg bg-[var(--border-warm)]/60"
              />
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex gap-2">
            <div className="h-5 w-24 animate-pulse rounded-full bg-[var(--border-warm)]/60" />
            <div className="h-5 w-28 animate-pulse rounded-full bg-[var(--border-warm)]/60" />
          </div>
          <div className="h-7 w-3/4 animate-pulse rounded bg-[var(--border-warm)]/60" />
          <div className="h-6 w-36 animate-pulse rounded bg-[var(--border-warm)]/60" />
          <div className="h-44 w-full animate-pulse rounded-xl bg-[var(--border-warm)]/60" />
          <div className="h-32 w-full animate-pulse rounded-xl bg-[var(--border-warm)]/60" />
        </div>
      </div>
    </main>
  );
}
