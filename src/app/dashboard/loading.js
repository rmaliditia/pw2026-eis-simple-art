const KOTAK = "animate-pulse rounded-xl bg-(--border-warm)/70";

export default function DashboardLoading() {
  return (
    <div role="status" className="flex flex-col gap-6">
      <span className="sr-only">Memuat dashboard...</span>
      <div className={`h-12 w-64 max-w-full ${KOTAK}`} />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">
        {[1, 2, 3, 4].map((nomor) => (
          <div key={nomor} className={`h-32 ${KOTAK}`} />
        ))}
      </div>
      <div className={`h-80 ${KOTAK}`} />
      <div className={`h-80 ${KOTAK}`} />
    </div>
  );
}