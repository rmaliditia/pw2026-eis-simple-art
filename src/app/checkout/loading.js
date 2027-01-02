export default function CheckoutLoading() {
  return (
    <div
      className="min-h-screen bg-storefront"
      aria-busy="true"
      aria-label="Memuat halaman checkout"
    >
      {/* Header Fokus Skeleton */}
      <div className="sticky top-0 z-30 border-b border-border-warm bg-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <div className="h-11 w-11 animate-pulse rounded-lg bg-border-warm/70" />
          <div className="h-6 w-28 animate-pulse rounded-md bg-border-warm/70" />
        </div>
      </div>

      {/* Stepper Skeleton */}
      <div className="border-b border-border-warm bg-surface">
        <div className="mx-auto grid max-w-6xl grid-cols-4 gap-2 px-4 py-3 sm:px-6 lg:px-8">
          {[1, 2, 3, 4].map((step) => (
            <div
              key={step}
              className="h-5 animate-pulse rounded-full bg-border-warm/70"
            />
          ))}
        </div>
      </div>

      {/* Konten Utama 2 Kolom */}
      <main className="mx-auto max-w-6xl px-4 py-5 pb-28 sm:px-6 lg:px-8 lg:py-8 lg:pb-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Form Alamat Skeleton */}
          <div className="rounded-xl border border-border-warm bg-surface p-5 lg:col-span-7">
            <div className="mb-5 flex items-center justify-between gap-2">
              <div className="h-5 w-40 animate-pulse rounded-md bg-border-warm/70" />
              <div className="h-6 w-36 animate-pulse rounded-full bg-border-warm/70" />
            </div>
            <div className="space-y-4">
              {[1, 2, 3, 4].map((field) => (
                <div key={field} className="space-y-2">
                  <div className="h-4 w-32 animate-pulse rounded bg-border-warm/70" />
                  <div className="h-11 w-full animate-pulse rounded-lg bg-border-warm/70" />
                </div>
              ))}
              <div className="space-y-2">
                <div className="h-4 w-28 animate-pulse rounded bg-border-warm/70" />
                <div className="h-24 w-full animate-pulse rounded-lg bg-border-warm/70" />
              </div>
            </div>
          </div>

          {/* Ringkasan Pesanan & Pembayaran Skeleton */}
          <aside className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-border-warm bg-surface p-5">
              <div className="mb-4 h-5 w-48 animate-pulse rounded-md bg-border-warm/70" />
              <div className="space-y-3">
                <div className="h-12 w-full animate-pulse rounded-lg bg-border-warm/70" />
                <div className="h-12 w-full animate-pulse rounded-lg bg-border-warm/70" />
              </div>
            </div>

            <div className="rounded-xl border border-border-warm bg-surface p-5">
              <div className="mb-4 h-5 w-40 animate-pulse rounded-md bg-border-warm/70" />
              <div className="space-y-3">
                <div className="h-4 w-full animate-pulse rounded bg-border-warm/70" />
                <div className="h-4 w-full animate-pulse rounded bg-border-warm/70" />
                <div className="my-3 h-px w-full bg-border-warm" />
                <div className="h-7 w-full animate-pulse rounded bg-border-warm/70" />
                <div className="hidden h-12 w-full animate-pulse rounded-lg bg-border-warm/70 lg:block" />
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
