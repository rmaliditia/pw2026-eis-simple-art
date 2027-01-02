const KOTAK = "animate-pulse rounded-xl bg-border-warm/70";

export default function DashboardLoading() {
  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">Memuat dashboard...</span>

      <div className="flex items-center justify-between gap-4">
        <div className={`h-12 w-64 max-w-full ${KOTAK}`} />
        <div className={`hidden h-11 w-36 md:block ${KOTAK}`} />
      </div>

      {/* Baris 1: 4 KPI */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[1, 2, 3, 4].map((nomor) => (
          <div key={nomor} className={`h-28 ${KOTAK}`} />
        ))}
      </div>

      {/* Baris 2: Tren & Status */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className={`h-80 ${KOTAK}`} />
        <div className={`h-80 ${KOTAK}`} />
      </div>

      {/* Baris 3: Pesanan Terbaru & Produk Terlaris */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className={`h-80 ${KOTAK}`} />
        <div className={`h-80 ${KOTAK}`} />
      </div>

      {/* Baris 4: Penjualan per Kategori & Perlu Restok */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className={`h-72 ${KOTAK}`} />
        <div className={`h-72 ${KOTAK}`} />
      </div>
    </div>
  );
}