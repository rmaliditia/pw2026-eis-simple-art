function SkeletonBlock({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-lg bg-border-warm/70 ${className}`}
    />
  );
}

export default function TentangLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Memuat halaman Tentang Kami"
      className="mx-auto w-full max-w-5xl space-y-12 px-4 py-6 sm:px-6 md:space-y-16 lg:px-8 lg:py-10"
    >
      <span className="sr-only">Memuat halaman Tentang Kami...</span>

      <section
        aria-hidden="true"
        className="grid items-center gap-7 lg:grid-cols-12 lg:gap-10"
      >
        <div className="order-2 space-y-4 lg:order-1 lg:col-span-6 lg:space-y-5">
          <SkeletonBlock className="h-3.5 w-52 rounded-full" />

          <div className="space-y-2.5">
            <SkeletonBlock className="h-8 w-full sm:h-9" />
            <SkeletonBlock className="h-8 w-4/5 sm:h-9" />
          </div>

          <div className="max-w-prose space-y-2.5 pt-1">
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-11/12" />
            <SkeletonBlock className="h-4 w-5/6" />
          </div>

          <div className="max-w-prose space-y-2.5">
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-10/12" />
          </div>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row">
            <SkeletonBlock className="h-11 w-full rounded-lg sm:w-40" />
            <SkeletonBlock className="h-11 w-full rounded-lg sm:w-44" />
          </div>
        </div>

        <div className="order-1 space-y-3 lg:order-2 lg:col-span-6">
          <div className="aspect-4/3 w-full animate-pulse rounded-2xl border border-border-warm bg-border-warm/65 lg:aspect-5/4" />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl border border-border-warm bg-secondary-tint p-4">
              <SkeletonBlock className="mt-0.5 size-8 shrink-0 rounded-lg bg-surface/90" />
              <div className="min-w-0 flex-1 space-y-2">
                <SkeletonBlock className="h-4 w-28 bg-surface/90" />
                <SkeletonBlock className="h-3 w-full bg-surface/80" />
                <SkeletonBlock className="h-3 w-4/5 bg-surface/80" />
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-border-warm bg-surface p-4">
              <SkeletonBlock className="mt-0.5 size-8 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1 space-y-2">
                <SkeletonBlock className="h-4 w-32" />
                <SkeletonBlock className="h-3 w-full" />
                <SkeletonBlock className="h-3 w-3/4" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-hidden="true" className="space-y-6">
        <div className="grid gap-3 md:grid-cols-12 md:items-end md:gap-6">
          <div className="space-y-2 md:col-span-7">
            <SkeletonBlock className="h-3.5 w-28 rounded-full" />
            <SkeletonBlock className="h-7 w-72 sm:h-8 sm:w-96" />
          </div>
          <div className="space-y-2 md:col-span-5">
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-5/6" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[0, 1, 2].map((index) => {
            const isTinted = index === 1;
            const innerTone = isTinted ? "bg-surface/90" : "";

            return (
              <div
                key={index}
                className={`flex flex-col justify-between gap-5 rounded-2xl border border-border-warm p-5 ${
                  isTinted ? "bg-secondary-tint" : "bg-surface"
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <SkeletonBlock
                      className={`size-10 rounded-xl ${innerTone}`}
                    />
                    <SkeletonBlock
                      className={`h-5 w-16 rounded-full ${innerTone}`}
                    />
                  </div>
                  <div className="space-y-2">
                    <SkeletonBlock className={`h-5 w-40 ${innerTone}`} />
                    <SkeletonBlock className={`h-3.5 w-full ${innerTone}`} />
                    <SkeletonBlock className={`h-3.5 w-11/12 ${innerTone}`} />
                    <SkeletonBlock className={`h-3.5 w-4/5 ${innerTone}`} />
                  </div>
                </div>
                <SkeletonBlock className={`h-5 w-32 ${innerTone}`} />
              </div>
            );
          })}
        </div>
      </section>

      <section
        aria-hidden="true"
        className="grid items-center gap-6 lg:grid-cols-12 lg:gap-10"
      >
        <div className="lg:col-span-5">
          <div className="aspect-5/4 w-full animate-pulse rounded-2xl border border-border-warm bg-border-warm/65 lg:aspect-square" />
        </div>

        <div className="space-y-4 lg:col-span-7">
          <SkeletonBlock className="h-3.5 w-40 rounded-full" />
          <div className="space-y-2">
            <SkeletonBlock className="h-7 w-full sm:h-8" />
            <SkeletonBlock className="h-7 w-3/4 sm:h-8" />
          </div>

          <div className="max-w-prose space-y-2.5">
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-11/12" />
            <SkeletonBlock className="h-4 w-5/6" />
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-border-warm bg-secondary-tint/75 p-4">
            <SkeletonBlock className="mt-0.5 size-9 shrink-0 rounded-lg bg-surface/90" />
            <div className="min-w-0 flex-1 space-y-2">
              <SkeletonBlock className="h-4 w-52 bg-surface/90" />
              <SkeletonBlock className="h-3.5 w-full bg-surface/80" />
              <SkeletonBlock className="h-3.5 w-4/5 bg-surface/80" />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <SkeletonBlock className="h-7 w-24 rounded-full" />
            <SkeletonBlock className="h-7 w-40 rounded-full" />
            <SkeletonBlock className="h-7 w-36 rounded-full" />
          </div>
        </div>
      </section>

      <section
        aria-hidden="true"
        className="grid items-center gap-6 rounded-2xl border border-border-warm bg-surface p-5 sm:p-7 lg:grid-cols-12 lg:gap-10 lg:p-8"
      >
        <div className="order-2 space-y-4 lg:order-1 lg:col-span-7">
          <SkeletonBlock className="h-7 w-56 rounded-full" />
          <SkeletonBlock className="h-7 w-5/6 sm:h-8" />

          <div className="max-w-prose space-y-2.5">
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-11/12" />
            <SkeletonBlock className="h-4 w-4/5" />
          </div>

          <div className="space-y-2.5 pt-1">
            {[0, 1, 2].map((item) => (
              <div key={item} className="flex items-center gap-2.5">
                <SkeletonBlock className="size-5 shrink-0 rounded-full" />
                <SkeletonBlock className="h-4 w-64 sm:w-80" />
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-1">
            <SkeletonBlock className="h-11 w-full rounded-lg sm:w-60" />
            <SkeletonBlock className="h-3.5 w-44" />
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-5">
          <div className="aspect-5/4 w-full animate-pulse rounded-xl border border-border-warm bg-border-warm/65 lg:aspect-square" />
        </div>
      </section>

      <section
        aria-hidden="true"
        className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10"
      >
        <div className="space-y-5 lg:col-span-7">
          <div className="space-y-2">
            <SkeletonBlock className="h-3.5 w-32 rounded-full" />
            <SkeletonBlock className="h-7 w-72 sm:h-8" />
            <SkeletonBlock className="h-4 w-full max-w-prose" />
          </div>

          <div className="divide-y divide-border-warm border-y border-border-warm">
            {[0, 1, 2, 3].map((poin) => (
              <div key={poin} className="flex items-start gap-4 py-4">
                <SkeletonBlock className="mt-0.5 h-5 w-7 shrink-0" />
                <div className="min-w-0 flex-1 space-y-2">
                  <SkeletonBlock className="h-4 w-56 sm:h-5" />
                  <SkeletonBlock className="h-3.5 w-full" />
                  <SkeletonBlock className="h-3.5 w-10/12" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-border-warm bg-surface p-5 sm:p-6 lg:col-span-5">
          <div className="space-y-2">
            <SkeletonBlock className="h-6 w-48" />
            <SkeletonBlock className="h-4 w-full" />
          </div>

          <div className="h-52 w-full animate-pulse rounded-xl border border-border-warm bg-border-warm/65 sm:h-56" />

          <SkeletonBlock className="h-11 w-full rounded-lg" />

          <div className="space-y-3 border-t border-border-warm pt-4">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-start gap-2.5">
                <SkeletonBlock className="mt-0.5 size-4 shrink-0 rounded" />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <SkeletonBlock className="h-4 w-full" />
                  {row !== 2 && <SkeletonBlock className="h-3.5 w-3/4" />}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-hidden="true">
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-border-warm bg-secondary-tint p-6 sm:p-8 md:flex-row md:items-center">
          <div className="w-full max-w-xl space-y-2">
            <SkeletonBlock className="h-6 w-4/5 bg-surface/90" />
            <SkeletonBlock className="h-4 w-full bg-surface/80" />
            <SkeletonBlock className="h-4 w-3/4 bg-surface/80" />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:shrink-0">
            <SkeletonBlock className="h-11 w-full rounded-lg bg-surface/90 sm:w-40" />
            <SkeletonBlock className="h-11 w-full rounded-lg bg-surface/90 sm:w-36" />
          </div>
        </div>
      </section>
    </div>
  );
}
