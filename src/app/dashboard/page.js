import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { requirePageAdmin } from "@/lib/session";

export default async function DashboardPage() {
  await requirePageAdmin("/dashboard");

  return (
    <section
      aria-labelledby="ringkasan-placeholder-heading"
      className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-xl border border-border-warm bg-surface p-6 text-center sm:p-8"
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
          className="text-base font-semibold lg:text-lg"
        >
          Ringkasan Toko Sedang Disiapkan
        </h2>
        <p className="text-sm text-(--text-muted)">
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
  );
}
