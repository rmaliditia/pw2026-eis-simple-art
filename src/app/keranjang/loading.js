export default function KeranjangLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat keranjang belanja"
      className="flex min-h-screen flex-col bg-storefront"
    >
      {/* Header Fokus Skeleton */}
      <header className="sticky top-0 z-30 border-b border-border-warm bg-surface">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <div className="size-11 shrink-0 animate-pulse rounded-lg bg-border-warm/70" />
          <div className="h-6 w-52 animate-pulse rounded-lg bg-border-warm/70" />
        </div>
      </header>

      {/* Stepper 4 Langkah Skeleton */}
      <div className="border-b border-border-warm bg-surface">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-4 gap-2 px-4 py-3 sm:flex sm:items-center sm:justify-center sm:gap-6 sm:px-6 lg:px-8">
          {[1, 2, 3, 4].map((step) => (
            <div
              key={step}
              className="flex flex-col items-center gap-1.5 sm:flex-row"
            >
              <div className="size-6 animate-pulse rounded-full bg-border-warm/70" />
              <div className="h-3.5 w-16 animate-pulse rounded bg-border-warm/70" />
            </div>
          ))}
        </div>
      </div>

      {/* Main Content Skeleton */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 pb-36 sm:px-6 lg:px-8 lg:py-8 lg:pb-12">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Kolom Daftar Item */}
          <div className="flex flex-col gap-3 lg:col-span-8">
            {/* Bar Pilih Semua & Hapus Terpilih Skeleton */}
            <div className="flex items-center justify-between rounded-xl border border-border-warm bg-surface px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="size-5 animate-pulse rounded bg-border-warm/70" />
                <div className="h-4 w-28 animate-pulse rounded bg-border-warm/70" />
              </div>
              <div className="h-4 w-28 animate-pulse rounded bg-border-warm/70" />
            </div>

            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex flex-col gap-3 rounded-xl border border-border-warm bg-surface p-3 sm:p-4"
              >
                <div className="flex items-start gap-2.5 sm:gap-3">
                  <div className="mt-3 size-5 shrink-0 animate-pulse rounded bg-border-warm/70" />
                  <div className="size-[72px] shrink-0 animate-pulse rounded-lg bg-border-warm/70 sm:size-20" />
                  <div className="flex flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="h-5 w-3/4 animate-pulse rounded bg-border-warm/70" />
                      <div className="size-8 shrink-0 animate-pulse rounded-lg bg-border-warm/70" />
                    </div>
                    <div className="h-4 w-24 animate-pulse rounded bg-border-warm/70" />
                    <div className="flex gap-1.5">
                      <div className="h-5 w-20 animate-pulse rounded-full bg-border-warm/70" />
                      <div className="h-5 w-16 animate-pulse rounded-full bg-border-warm/70" />
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-border-warm pt-3">
                  <div className="flex flex-col gap-1">
                    <div className="h-3 w-16 animate-pulse rounded bg-border-warm/70" />
                    <div className="h-5 w-24 animate-pulse rounded bg-border-warm/70" />
                  </div>
                  <div className="h-11 w-32 animate-pulse rounded-lg bg-border-warm/70" />
                </div>
              </div>
            ))}
          </div>

          {/* Ringkasan Subtotal Skeleton */}
          <div className="hidden flex-col gap-3 rounded-xl border border-border-warm bg-surface p-5 lg:col-span-4 lg:flex">
            <div className="h-5 w-36 animate-pulse rounded bg-border-warm/70" />
            <div className="flex items-center justify-between">
              <div className="h-4 w-32 animate-pulse rounded bg-border-warm/70" />
              <div className="h-5 w-24 animate-pulse rounded bg-border-warm/70" />
            </div>
            <div className="h-12 w-full animate-pulse rounded-lg bg-border-warm/70" />
          </div>
        </div>
      </main>

      {/* Mobile Sticky Bottom Bar Skeleton */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-border-warm bg-surface p-4 lg:hidden">
        <div className="flex flex-col gap-1.5">
          <div className="h-3.5 w-24 animate-pulse rounded bg-border-warm/70" />
          <div className="h-6 w-28 animate-pulse rounded bg-border-warm/70" />
        </div>
        <div className="h-12 w-36 animate-pulse rounded-lg bg-border-warm/70" />
      </div>
    </div>
  );
}
