"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  ClipboardList,
  LayoutDashboard,
  Loader2,
  LogOut,
  Package,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const MENU_ADMIN = [
  { href: "/dashboard", label: "Ringkasan", Icon: LayoutDashboard },
  { href: "/dashboard/produk", label: "Produk & Stok", Icon: Package },
  { href: "/dashboard/kategori", label: "Kategori", Icon: Tag },
  { href: "/dashboard/pesanan", label: "Pesanan", Icon: ClipboardList },
];

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

function AdminAccountFooter({ namaAdmin, onNavigasi }) {
  const [memproses, setMemproses] = useState(false);
  const [gagal, setGagal] = useState(false);

  async function keluar() {
    setMemproses(true);
    setGagal(false);

    try {
      const result = await signOut();
      if (result?.error) {
        throw new Error(result.error.message || "Gagal keluar");
      }
      onNavigasi?.();
      // Muat ulang penuh agar cache halaman admin ikut dibuang.
      window.location.assign("/");
    } catch {
      setMemproses(false);
      setGagal(true);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-foreground">
            {namaAdmin}
          </p>
          <p className="text-xs text-muted-foreground">Pemilik Usaha</p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={keluar}
          disabled={memproses}
          title="Keluar"
          aria-label="Keluar dari akun admin"
          aria-busy={memproses}
          className={cn(
            "size-11 shrink-0 text-danger hover:bg-danger-tint hover:text-danger",
            FOCUS_RING,
          )}
        >
          {memproses ? (
            <Loader2
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
              className="animate-spin"
            />
          ) : (
            <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
          )}
        </Button>
      </div>
      {gagal && (
        <p role="alert" className="text-xs text-danger">
          Gagal keluar. Silakan coba lagi.
        </p>
      )}
    </div>
  );
}

// Dipakai sidebar desktop dan drawer mobile agar isinya selalu sama.
export function AdminSidebarContent({
  namaAdmin,
  jumlahPesanan = 0,
  onNavigasi,
}) {
  const pathname = usePathname();

  return (
    <>
      <div className="flex h-16 shrink-0 flex-col justify-center border-b border-border-warm pr-14 pl-4 lg:pr-4">
        <Link
          href="/dashboard"
          onClick={onNavigasi}
          className="inline-flex min-h-11 w-fit shrink-0 items-center rounded-lg text-lg font-semibold tracking-tight whitespace-nowrap text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface md:text-xl"
        >
          Ei&apos;s Simple Art
        </Link>
        <span className="text-xs leading-none font-medium text-muted-foreground">
          Admin
        </span>
      </div>

      <nav aria-label="Menu admin" className="p-3">
        <p className="px-3 pb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Kelola Toko
        </p>
        <ul className="flex flex-col gap-2 lg:gap-1">
          {MENU_ADMIN.map(({ href, label, Icon }) => {
            const aktif =
              href === "/dashboard"
                ? pathname === href
                : pathname === href || pathname.startsWith(`${href}/`);
            const badge = href === "/dashboard/pesanan" ? jumlahPesanan : 0;

            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigasi}
                  aria-current={aktif ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm transition-colors duration-150",
                    aktif
                      ? "bg-primary/10 font-semibold text-primary"
                      : "font-medium text-muted-foreground hover:bg-admin hover:text-foreground",
                    FOCUS_RING,
                  )}
                >
                  <Icon
                    size={20}
                    strokeWidth={aktif ? 2 : 1.75}
                    aria-hidden="true"
                  />
                  {label}
                  {badge > 0 && (
                    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-medium text-white tabular-nums">
                      {badge}
                      <span className="sr-only"> pesanan perlu diproses</span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto flex flex-col gap-2 border-t border-border-warm p-3">
        <Link
          href="/"
          onClick={onNavigasi}
          className={cn(
            "flex min-h-11 items-center justify-between gap-2 rounded-lg border border-border-control px-3 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-admin",
            FOCUS_RING,
          )}
        >
          Lihat Toko
          <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
        </Link>
        <AdminAccountFooter namaAdmin={namaAdmin} onNavigasi={onNavigasi} />
      </div>
    </>
  );
}

export default function AdminSidebar(props) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col overflow-y-auto border-r border-border-warm bg-surface lg:flex">
      <AdminSidebarContent {...props} />
    </aside>
  );
}
