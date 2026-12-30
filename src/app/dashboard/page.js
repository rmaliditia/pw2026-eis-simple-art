import Link from "next/link";
import { LayoutDashboard, Plus } from "lucide-react";
import { requirePageAdmin } from "@/lib/session";

export default async function DashboardPage() {
  await requirePageAdmin("/dashboard");

  return (
    <div className="flex min-w-0 flex-col gap-5 pb-4 md:pb-0">
      <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between md:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold text-foreground lg:text-2xl">
            Ringkasan Toko
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Pantau katalog, kategori, dan aktivitas pesanan Ei&apos;s Simple Art.
          </p>
        </div>

        <Link
          href="/dashboard/produk"
          className="hidden min-h-11 shrink-0 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium whitespace-nowrap text-white transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring md:inline-flex"
        >
          <Plus size={16} strokeWidth={2} aria-hidden="true" />
          Tambah Produk
        </Link>
      </div>

      <section
        aria-labelledby="ringkasan-placeholder-heading"
        className="mx-auto flex w-full max-w-lg flex-col items-center gap-4 rounded-xl border border-border-warm bg-surface p-6 text-center sm:p-8"
      >
        <LayoutDashboard
          size={40}
          strokeWidth={1.75}
          aria-hidden="true"
          className="text-primary-decorative"
        />
        <div className="flex flex-col gap-2">
          <h2
            id="ringkasan-placeholder-heading"
            className="text-base font-semibold text-foreground lg:text-lg"
          >
            Ringkasan Toko Sedang Disiapkan
          </h2>
          <p className="text-sm text-muted-foreground">
            Halaman Ringkasan Toko, 4 KPI utama, dan Checklist Onboarding 6
            Langkah sedang disiapkan pada tahap pengembangan berikutnya.
          </p>
        </div>
        <Link
          href="/dashboard/kategori"
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          Kelola Kategori
        </Link>
      </section>

      <Link
        href="/dashboard/produk"
        aria-label="Tambah Produk"
        title="Tambah Produk"
        className="fixed right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-30 inline-flex size-14 items-center justify-center rounded-full bg-primary text-white shadow-sheet transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring md:hidden"
      >
        <Plus size={24} strokeWidth={2} aria-hidden="true" />
      </Link>
    </div>
  );
}