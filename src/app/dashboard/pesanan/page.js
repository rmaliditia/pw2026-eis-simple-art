import PesananTableClient from "@/components/dashboard/PesananTableClient";
import { requirePageAdmin } from "@/lib/session";

export const metadata = {
  title: "Manajemen Pesanan | Dashboard Admin",
  description: "Pantau pesanan masuk, detail warna dan catatan custom, serta pembaruan status pengiriman.",
  robots: { index: false, follow: false },
};

export default async function DashboardPesananPage() {
  await requirePageAdmin("/dashboard/pesanan");
  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-(--text-primary) lg:text-2xl">Manajemen Pesanan</h1>
          <p className="text-sm text-(--text-muted)">Kelola status pesanan, cek catatan custom pembeli, dan input resi pengiriman.</p>
        </div>
        <span className="inline-flex w-fit items-center rounded-full border border-(--border-warm) bg-surface px-3 py-1 text-xs font-medium text-(--text-muted)">
          Pratinjau UI (Data Contoh)
        </span>
      </div>
      <PesananTableClient />
    </section>
  );
}