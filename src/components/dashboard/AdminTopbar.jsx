"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";

const JUDUL_HALAMAN = {
  "/dashboard": "Ringkasan Toko",
  "/dashboard/produk": "Produk & Stok",
  "/dashboard/kategori": "Kategori",
  "/dashboard/pesanan": "Pesanan",
};

export default function AdminTopbar() {
  const pathname = usePathname();

  return (
    <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-(--border-warm) bg-(--surface) px-4 py-2 sm:px-6">
      <h1 className="text-xl font-semibold lg:text-[22px] lg:tracking-[-0.15px]">
        {JUDUL_HALAMAN[pathname] ?? "Dashboard Admin"}
      </h1>
      {pathname === "/dashboard" && (
        <Link
          href="/dashboard/produk"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-(--primary) px-4 text-sm font-medium text-white hover:bg-(--primary-hover) focus-visible:[outline:2px_solid_var(--focus-ring)] focus-visible:outline-offset-2"
        >
          <Plus size={16} strokeWidth={2} aria-hidden="true" />
          Tambah Produk
        </Link>
      )}
    </header>
  );
}