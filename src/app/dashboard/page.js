import Link from "next/link";
import { Plus } from "lucide-react";
import DashboardKpiCards from "@/components/dashboard/DashboardKpiCards";
import SalesTrend from "@/components/dashboard/SalesTrend";
import RecentOrders from "@/components/dashboard/RecentOrders";
import TopProducts from "@/components/dashboard/TopProducts";
import { buttonVariants } from "@/components/ui/button";
import { getRingkasanDashboard } from "@/lib/dashboard-ringkasan";
import { requirePageAdmin } from "@/lib/session";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Ringkasan Toko",
  description:
    "Pantau produk, kategori, pesanan, dan pendapatan Ei's Simple Art.",
};

const FOKUS =
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

export default async function DashboardPage() {
  // Guard harus berjalan sebelum data diambil
  await requirePageAdmin("/dashboard");
  const {
    kartu,
    pesananTerbaru,
    produkTerlaris,
    tren,
    statusPesanan,
  } = await getRingkasanDashboard();

  return (
    <div className="flex min-w-0 flex-col gap-6 pb-4 md:pb-0">
      <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between md:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold text-foreground lg:text-2xl">
            Ringkasan Toko
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Pantau katalog, kategori, dan aktivitas pesanan Ei&apos;s Simple
            Art.
          </p>
        </div>

        <Link
          href="/dashboard/produk"
          className={cn(
            buttonVariants(),
            "hidden h-auto min-h-11 gap-2 px-4 md:inline-flex",
            FOKUS,
          )}
        >
          <Plus aria-hidden="true" />
          Tambah Produk
        </Link>
      </div>

      <DashboardKpiCards kartu={kartu} tren={tren} />
      <SalesTrend tren={tren} statusPesanan={statusPesanan} />
      <div className="grid grid-cols-1 gap-6 2xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] 2xl:items-start">
        <RecentOrders pesanan={pesananTerbaru} />
        <TopProducts produk={produkTerlaris} />
      </div>

      <Link
        href="/dashboard/produk"
        aria-label="Tambah Produk"
        title="Tambah Produk"
        className={cn(
          buttonVariants(),
          "fixed right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-30 size-14 rounded-full shadow-sheet md:hidden",
          FOKUS,
        )}
      >
        <Plus className="size-6" aria-hidden="true" />
      </Link>
    </div>
  );
}