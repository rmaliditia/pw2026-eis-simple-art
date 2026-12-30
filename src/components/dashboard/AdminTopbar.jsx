"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import AdminMobileNav from "@/components/dashboard/AdminMobileNav";

const DAFTAR_HALAMAN = [
  { href: "/dashboard/produk", label: "Produk & Stok" },
  { href: "/dashboard/kategori", label: "Kategori" },
  { href: "/dashboard/pesanan", label: "Pesanan" },
];

function ambilLabelSubhalaman(pathname) {
  const cocok = DAFTAR_HALAMAN.find(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  );
  return cocok?.label ?? null;
}

export default function AdminTopbar({ namaAdmin, jumlahPesanan }) {
  const pathname = usePathname();
  const subhalaman = pathname === "/dashboard" ? null : ambilLabelSubhalaman(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border-warm bg-surface px-4 sm:px-6 lg:static">
      <div className="flex min-w-0 items-center gap-1">
        <div className="lg:hidden">
          <AdminMobileNav
            namaAdmin={namaAdmin}
            jumlahPesanan={jumlahPesanan}
          />
        </div>

        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex items-center gap-1 text-sm">
            {subhalaman ? (
              <>
                <li className="shrink-0">
                  <Link
                    href="/dashboard"
                    className="inline-flex min-h-11 items-center rounded-lg px-1.5 font-medium text-muted-foreground transition-colors duration-150 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                    Dashboard
                  </Link>
                </li>
                <li aria-hidden="true" className="shrink-0 text-muted-foreground">
                  <ChevronRight size={16} strokeWidth={1.75} />
                </li>
                <li className="min-w-0">
                  <span
                    aria-current="page"
                    className="block truncate px-1 font-semibold text-foreground"
                  >
                    {subhalaman}
                  </span>
                </li>
              </>
            ) : (
              <li className="min-w-0">
                <span
                  aria-current="page"
                  className="block truncate px-1 font-semibold text-foreground"
                >
                  Dashboard
                </span>
              </li>
            )}
          </ol>
        </nav>
      </div>
    </header>
  );
}