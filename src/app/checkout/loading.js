export default function CheckoutLoading() {
  return (
    <div className="min-h-screen bg-storefront">
      {/* Header Fokus Skeleton */}
      <div className="sticky top-0 z-30 w-full border-b border-border-warm bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <div className="h-11 w-11 animate-pulse rounded-lg bg-border-warm/70" />
          <div className="h-6 w-28 animate-pulse rounded-md bg-border-warm/70" />
        </div>
      </div>

      {/* Stepper Skeleton */}
      <div className="border-b border-border-warm bg-surface/60 py-3">
        <div className="mx-auto grid max-w-6xl grid-cols-4 gap-2 px-4 sm:px-6 lg:px-8">
          {[1, 2, 3, 4].map((step) => (
            <div
              key={step}
              className="h-5 animate-pulse rounded bg-border-warm/70"
            />
          ))}
        </div>
      </div>

      <main className="mx-auto max-w-6xl px-4 py-5 pb-28 sm:px-6 lg:px-8 lg:py-8 lg:pb-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Kolom Kiri: Form Alamat */}
          <div className="rounded-xl border border-border-warm bg-surface p-5 lg:col-span-7">
            <div className="mb-5 flex items-center justify-between gap-2">
              <div className="h-5 w-40 animate-pulse rounded bg-border-warm/70" />
              <div className="h-5 w-36 animate-pulse rounded-full bg-border-warm/70" />
            </div>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5, 6].map((field) => (
                <div key={field} className="space-y-1.5">
                  <div className="h-4 w-32 animate-pulse rounded bg-border-warm/70" />
                  <div
                    className={`${field === 5 ? "h-20" : "h-11"} w-full animate-pulse rounded-lg bg-border-warm/60`}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Kolom Kanan: Ringkasan & Pembayaran */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-border-warm bg-surface p-5">
              <div className="mb-4 h-5 w-44 animate-pulse rounded bg-border-warm/70" />
              <div className="space-y-3">
                <div className="h-12 w-full animate-pulse rounded bg-border-warm/60" />
                <div className="h-8 w-full animate-pulse rounded bg-border-warm/60" />
              </div>
            </div>

            <div className="rounded-xl border border-border-warm bg-surface p-5">
              <div className="mb-4 h-5 w-40 animate-pulse rounded bg-border-warm/70" />
              <div className="space-y-3">
                <div className="h-4 w-full animate-pulse rounded bg-border-warm/60" />
                <div className="h-4 w-full animate-pulse rounded bg-border-warm/60" />
                <div className="h-7 w-full animate-pulse rounded bg-border-warm/70" />
                <div className="hidden h-12 w-full animate-pulse rounded-lg bg-border-warm/70 lg:block" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
