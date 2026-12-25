export default function KeranjangLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat keranjang belanja"
      className="min-h-screen flex flex-col bg-storefront"
    >
      {/* Header & Stepper Skeleton */}
      <header className="sticky top-0 z-30 bg-surface border-b border-border-warm">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-3">
          <div className="size-11 rounded-lg animate-pulse bg-border-warm/70 shrink-0" />
          <div className="h-7 w-44 rounded-lg animate-pulse bg-border-warm/70" />
        </div>
        <div className="border-t border-border-warm bg-storefront">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-2">
            <div className="h-4 w-24 rounded animate-pulse bg-border-warm/70" />
            <div className="h-4 w-32 rounded animate-pulse bg-border-warm/70" />
            <div className="h-4 w-28 rounded animate-pulse bg-border-warm/70" />
          </div>
        </div>
      </header>

      {/* Main Content Skeleton */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-4 lg:py-6 pb-28 lg:pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
          {/* Daftar Item Skeleton */}
          <div className="lg:col-span-8 flex flex-col gap-3">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="bg-surface border border-border-warm rounded-xl p-3 sm:p-4 flex flex-col gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="size-[72px] rounded-lg animate-pulse bg-border-warm/70 shrink-0" />
                  <div className="flex-1 flex flex-col gap-2">
                    <div className="h-5 w-3/4 rounded animate-pulse bg-border-warm/70" />
                    <div className="h-5 w-24 rounded-full animate-pulse bg-border-warm/70" />
                    <div className="h-5 w-28 rounded animate-pulse bg-border-warm/70" />
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border-warm">
                  <div className="size-11 rounded-lg animate-pulse bg-border-warm/70" />
                  <div className="flex items-center gap-2">
                    <div className="size-11 rounded-lg animate-pulse bg-border-warm/70" />
                    <div className="h-5 w-6 rounded animate-pulse bg-border-warm/70" />
                    <div className="size-11 rounded-lg animate-pulse bg-border-warm/70" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Ringkasan Subtotal Skeleton */}
          <div className="lg:col-span-4 bg-surface border border-border-warm rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="h-4 w-32 rounded animate-pulse bg-border-warm/70" />
              <div className="h-5 w-24 rounded animate-pulse bg-border-warm/70" />
            </div>
            <div className="h-8 w-full rounded animate-pulse bg-border-warm/70" />
            <div className="hidden lg:block h-12 w-full rounded-lg animate-pulse bg-border-warm/70" />
          </div>
        </div>
      </main>

      {/* Mobile Sticky Bottom Bar Skeleton */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-border-warm p-4 flex items-center justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <div className="h-3.5 w-24 rounded animate-pulse bg-border-warm/70" />
          <div className="h-6 w-28 rounded animate-pulse bg-border-warm/70" />
        </div>
        <div className="h-12 w-44 rounded-lg animate-pulse bg-border-warm/70" />
      </div>
    </div>
  );
}
