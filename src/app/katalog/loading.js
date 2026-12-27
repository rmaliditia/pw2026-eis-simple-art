// src/app/katalog/loading.js

const SIDEBAR_KATEGORI_ITEMS = [1, 2, 3, 4, 5];
const PRODUCT_CARD_ITEMS = [1, 2, 3, 4, 5, 6];

export default function KatalogLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Memuat katalog produk"
      className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
    >
      <span className="sr-only">Memuat daftar produk katalog...</span>

      {/* Header Katalog & Search Bar Inline (Khusus Mobile) Skeleton */}
      <div>
        <div className="space-y-2">
          <div className="h-7 w-44 animate-pulse rounded-lg bg-border-warm/70 lg:h-8 lg:w-52" />
          <div className="h-4 w-72 max-w-full animate-pulse rounded bg-border-warm/70 sm:w-96" />
        </div>

        <div className="mt-4 h-11 w-full animate-pulse rounded-xl border border-border-warm bg-surface md:hidden" />
      </div>

      {/* Konten Utama: Sidebar Desktop Compact + Area Hasil Produk */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">
        {/* Sidebar Filter Desktop Skeleton */}
        <aside
          aria-hidden="true"
          className="hidden space-y-4 rounded-xl border border-border-warm bg-surface p-4 lg:block"
        >
          <div className="flex items-center justify-between border-b border-border-warm pb-2.5">
            <div className="h-4 w-28 animate-pulse rounded bg-border-warm/70" />
            <div className="h-4 w-12 animate-pulse rounded bg-border-warm/60" />
          </div>

          {/* Kategori */}
          <div className="space-y-1.5">
            <div className="h-4 w-20 animate-pulse rounded bg-border-warm/70" />
            <div className="space-y-1">
              {SIDEBAR_KATEGORI_ITEMS.map((item) => (
                <div
                  key={item}
                  className="flex min-h-9 items-center justify-between gap-2 px-2"
                >
                  <div className="flex items-center gap-2">
                    <div className="size-4 shrink-0 animate-pulse rounded-full bg-border-warm/70" />
                    <div className="h-4 w-28 animate-pulse rounded bg-border-warm/70" />
                  </div>
                  <div className="h-3.5 w-7 animate-pulse rounded bg-border-warm/60" />
                </div>
              ))}
            </div>
          </div>

          {/* Rentang Harga */}
          <div className="space-y-2.5 border-t border-border-warm pt-3.5">
            <div className="h-4 w-28 animate-pulse rounded bg-border-warm/70" />
            <div className="grid grid-cols-2 gap-2">
              <div className="h-9 animate-pulse rounded-lg bg-border-warm/70" />
              <div className="h-9 animate-pulse rounded-lg bg-border-warm/70" />
            </div>
            <div className="h-9 w-full animate-pulse rounded-lg bg-border-warm/60" />
            <div className="flex flex-wrap gap-1.5">
              <div className="h-8 w-24 animate-pulse rounded-full bg-border-warm/60" />
              <div className="h-8 w-36 animate-pulse rounded-full bg-border-warm/60" />
              <div className="h-8 w-24 animate-pulse rounded-full bg-border-warm/60" />
            </div>
          </div>

          {/* Sifat Produk (Chip Ringkas) */}
          <div className="space-y-2 border-t border-border-warm pt-3.5">
            <div className="h-4 w-24 animate-pulse rounded bg-border-warm/70" />
            <div className="flex flex-wrap gap-1.5">
              <div className="h-9 w-28 animate-pulse rounded-full bg-border-warm/60" />
              <div className="h-9 w-24 animate-pulse rounded-full bg-border-warm/60" />
              <div className="h-9 w-24 animate-pulse rounded-full bg-border-warm/60" />
              <div className="h-9 w-24 animate-pulse rounded-full bg-border-warm/60" />
            </div>
          </div>
        </aside>

        {/* Area Kontrol (2 Baris) & Grid Kartu Produk Skeleton */}
        <div aria-hidden="true" className="min-w-0 space-y-4">
          <div className="space-y-2.5">
            {/* Baris 1: Tombol Filter (Mobile) + Urutkan | Layout Switch */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="size-11 animate-pulse rounded-lg border border-border-warm bg-surface lg:hidden" />
                <div className="h-11 w-11 animate-pulse rounded-lg border border-border-warm bg-surface sm:w-28" />
              </div>

              <div className="h-11 w-[88px] animate-pulse rounded-lg border border-border-warm bg-surface" />
            </div>

            {/* Baris 2: Jumlah Hasil */}
            <div className="h-5 w-40 animate-pulse rounded bg-border-warm/70" />
          </div>

          {/* Grid Kartu Produk (Opsi 1: foto aspect-square + teks di bawah foto) */}
          <div className="grid grid-cols-2 auto-rows-fr gap-3 sm:gap-4 xl:grid-cols-3">
            {PRODUCT_CARD_ITEMS.map((item) => (
              <div
                key={item}
                className="flex flex-col overflow-hidden rounded-xl border border-border-warm bg-surface"
              >
                <div className="aspect-square w-full animate-pulse bg-border-warm/70" />

                <div className="flex flex-1 flex-col gap-2 p-3 sm:p-3.5">
                  <div className="h-3 w-20 animate-pulse rounded bg-border-warm/60" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-full animate-pulse rounded bg-border-warm/70" />
                    <div className="h-4 w-3/4 animate-pulse rounded bg-border-warm/70" />
                  </div>
                  <div className="h-4 w-24 animate-pulse rounded bg-border-warm/70" />
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <div className="h-5 w-20 animate-pulse rounded-full bg-border-warm/60" />
                    <div className="h-5 w-14 animate-pulse rounded-full bg-border-warm/60" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
