// src/app/loading.js
const KATEGORI_SKELETON = [0, 1, 2, 3, 4];
const PRODUK_SKELETON = [0, 1, 2, 3, 4, 5, 6, 7];

export default function HomeLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Memuat beranda..."
      className="mx-auto w-full max-w-7xl space-y-10 px-4 py-6 sm:px-6 md:space-y-14 lg:px-8 lg:py-10"
    >
      <span className="sr-only">Memuat halaman beranda...</span>

      {/* 1. Skeleton Hero Section */}
      <section
        aria-hidden="true"
        className="grid items-center gap-6 lg:grid-cols-12 lg:gap-10"
      >
        <div className="order-2 space-y-4 lg:order-1 lg:col-span-6 lg:space-y-5">
          <div className="h-4 w-48 max-w-full animate-pulse rounded-md bg-border-warm/70" />
          <div className="space-y-2.5">
            <div className="h-8 w-full animate-pulse rounded-lg bg-border-warm/70 lg:h-10" />
            <div className="h-8 w-4/5 animate-pulse rounded-lg bg-border-warm/70 lg:h-10" />
          </div>
          <div className="max-w-xl space-y-2">
            <div className="h-4 w-full animate-pulse rounded-md bg-border-warm/60" />
            <div className="h-4 w-11/12 animate-pulse rounded-md bg-border-warm/60" />
            <div className="h-4 w-3/4 animate-pulse rounded-md bg-border-warm/60" />
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="h-11 w-36 animate-pulse rounded-lg bg-border-warm/70" />
            <div className="h-11 w-44 animate-pulse rounded-lg bg-border-warm/60" />
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-6">
          <div className="aspect-4/3 w-full animate-pulse rounded-2xl border border-border-warm bg-border-warm/70 lg:aspect-5/4" />
        </div>
      </section>

      {/* 2. Skeleton 5 Kategori Cepat (Horizontal) */}
      <section aria-hidden="true" className="space-y-4">
        <div className="space-y-2">
          <div className="h-6 w-40 animate-pulse rounded-md bg-border-warm/70" />
          <div className="h-4 w-72 max-w-full animate-pulse rounded-md bg-border-warm/60" />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
          {KATEGORI_SKELETON.map((item, index) => (
            <div
              key={item}
              className={`flex min-h-14 flex-row items-center gap-3 rounded-xl border border-border-warm bg-surface px-3.5 py-3 ${
                index === KATEGORI_SKELETON.length - 1
                  ? "col-span-2 sm:col-span-1"
                  : ""
              }`}
            >
              <div className="size-9 shrink-0 animate-pulse rounded-lg bg-border-warm/70" />
              <div className="h-4 w-20 animate-pulse rounded-md bg-border-warm/70" />
            </div>
          ))}
        </div>
      </section>

      {/* 3. Skeleton Grid Produk Unggulan */}
      <section aria-hidden="true" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-6 w-36 max-w-full animate-pulse rounded-md bg-border-warm/70" />
            <div className="h-4 w-full max-w-64 animate-pulse rounded-md bg-border-warm/60" />
          </div>
          <div className="h-11 w-24 shrink-0 animate-pulse rounded-lg bg-border-warm/60 sm:w-28" />
        </div>

        <div className="grid grid-cols-2 auto-rows-fr gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
          {PRODUK_SKELETON.map((item) => (
            <div
              key={item}
              className="flex h-full flex-col overflow-hidden rounded-xl border border-border-warm bg-surface"
            >
              <div className="aspect-square w-full shrink-0 animate-pulse bg-border-warm/70" />
              <div className="flex flex-1 flex-col gap-2 p-3 sm:p-3.5">
                <div className="h-3.5 w-16 animate-pulse rounded-md bg-border-warm/60" />
                <div className="space-y-1.5">
                  <div className="h-4 w-full animate-pulse rounded-md bg-border-warm/70" />
                  <div className="h-4 w-3/4 animate-pulse rounded-md bg-border-warm/70" />
                </div>
                <div className="h-4 w-24 animate-pulse rounded-md bg-border-warm/70" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Skeleton Banner Cerita Usaha Rumahan */}
      <section aria-hidden="true">
        <div className="grid overflow-hidden rounded-2xl border border-border-warm bg-surface lg:grid-cols-12">
          <div className="aspect-4/3 w-full animate-pulse bg-border-warm/70 lg:col-span-5 lg:aspect-auto lg:min-h-75" />
          <div className="flex flex-col justify-center space-y-4 p-5 sm:p-7 lg:col-span-7 lg:p-10">
            <div className="h-4 w-36 max-w-full animate-pulse rounded-md bg-border-warm/70" />
            <div className="h-7 w-4/5 animate-pulse rounded-lg bg-border-warm/70" />
            <div className="space-y-2">
              <div className="h-4 w-full animate-pulse rounded-md bg-border-warm/60" />
              <div className="h-4 w-11/12 animate-pulse rounded-md bg-border-warm/60" />
              <div className="h-4 w-2/3 animate-pulse rounded-md bg-border-warm/60" />
            </div>
            <div className="pt-1">
              <div className="h-11 w-44 max-w-full animate-pulse rounded-lg bg-border-warm/70" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
