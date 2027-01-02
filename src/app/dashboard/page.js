import Link from "next/link";
import { Plus } from "lucide-react";

import CategorySalesCard from "@/components/dashboard/CategorySalesCard";
import DashboardKpiCards from "@/components/dashboard/DashboardKpiCards";
import LowStockCard from "@/components/dashboard/LowStockCard";
import RecentOrders from "@/components/dashboard/RecentOrders";
import SalesTrend from "@/components/dashboard/SalesTrend";
import TopProducts from "@/components/dashboard/TopProducts";
import { buttonVariants } from "@/components/ui/button";
import { getRingkasanDashboard } from "@/lib/dashboard-ringkasan";
import { requirePageAdmin } from "@/lib/session";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Ringkasan Toko",
  description:
    "Pantau performa penjualan, pesanan, dan kesiapan stok Ei's Simple Art.",
};

const FOKUS =
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

export default async function DashboardPage() {
  // Guard harus berjalan sebelum data diambil
  await requirePageAdmin("/dashboard");
  const {
    kartu,
    tren,
    statusPesanan,
    pesananTerbaru,
    produkTerlaris,
    penjualanPerKategori,
    stokPerluPerhatian,
  } = await getRingkasanDashboard();

  return (
    <div className="flex min-w-0 flex-col gap-6 pb-4 md:pb-0">
      <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between md:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold text-foreground lg:text-2xl">
            Ringkasan Toko
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Pantau performa penjualan, pesanan, dan kesiapan stok Ei&apos;s
            Simple Art.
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

      {/* Baris 1: 4 KPI analitik unik */}
      <DashboardKpiCards kartu={kartu} tren={tren} />

      {/* Baris 2: Tren penjualan (7/30 hari) & distribusi status pesanan */}
      <SalesTrend tren={tren} statusPesanan={statusPesanan} />

      {/* Baris 3: Pesanan terbaru & produk terlaris */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] xl:items-start">
        <RecentOrders pesanan={pesananTerbaru} />
        <TopProducts produk={produkTerlaris} />
      </div>

      {/* Baris 4: Penjualan per kategori & peringatan perlu restok */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 xl:items-stretch">
        <CategorySalesCard kategori={penjualanPerKategori} />
        <LowStockCard stokPerluPerhatian={stokPerluPerhatian} />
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