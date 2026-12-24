"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import AdminMobileNav from "@/components/dashboard/AdminMobileNav";

const DAFTAR_JUDUL = [
  { href: "/dashboard/produk", judul: "Produk & Stok" },
  { href: "/dashboard/kategori", judul: "Kategori" },
  { href: "/dashboard/pesanan", judul: "Pesanan" },
];

function ambilJudulHalaman(pathname) {
  if (pathname === "/dashboard") {
    return "Ringkasan Toko";
  }

  const cocok = DAFTAR_JUDUL.find(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  );

  return cocok?.judul ?? "Dashboard Admin";
}

export default function AdminTopbar({ namaAdmin, jumlahPesanan }) {
  const pathname = usePathname();
  const adalahRingkasan = pathname === "/dashboard";

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border-warm bg-surface px-4 sm:px-6 lg:static">
        <div className="flex min-w-0 items-center gap-1">
          <div className="lg:hidden">
            <AdminMobileNav
              namaAdmin={namaAdmin}
              jumlahPesanan={jumlahPesanan}
            />
          </div>
          <h1 className="truncate text-xl font-semibold lg:text-2xl">
            {ambilJudulHalaman(pathname)}
          </h1>
        </div>
        {adalahRingkasan && (
          <Link
            href="/dashboard/produk"
            className="hidden min-h-11 shrink-0 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium whitespace-nowrap text-white transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring md:inline-flex"
          >
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
            Tambah Produk
          </Link>
        )}
      </header>

      {adalahRingkasan && (
        <Link
          href="/dashboard/produk"
          aria-label="Tambah Produk"
          title="Tambah Produk"
          className="fixed right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-30 inline-flex size-14 items-center justify-center rounded-full bg-primary text-white shadow-sheet transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring md:hidden"
        >
          <Plus size={24} strokeWidth={2} aria-hidden="true" />
        </Link>
      )}
    </>
  );
}
