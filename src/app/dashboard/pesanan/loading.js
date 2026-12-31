export default function DashboardPesananLoading() {
  return (
    <section className="space-y-4" aria-busy="true">
      <div className="h-7 w-56 animate-pulse rounded-lg bg-border-warm/70" />
      <div className="h-24 animate-pulse rounded-xl border border-border-warm bg-surface" />
      <div className="space-y-3">
        <div className="h-14 animate-pulse rounded-xl border border-border-warm bg-surface" />
        <div className="h-14 animate-pulse rounded-xl border border-border-warm bg-surface" />
      </div>
    </section>
  );
}