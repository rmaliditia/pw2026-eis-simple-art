"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { AdminSidebarContent } from "@/components/dashboard/AdminSidebar";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function AdminMobileNav({ namaAdmin, jumlahPesanan }) {
  const [terbuka, setTerbuka] = useState(false);

  return (
    <div className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-(--border-warm) bg-(--surface) px-3 lg:hidden">
      <Sheet open={terbuka} onOpenChange={setTerbuka}>
        <SheetTrigger
          aria-label="Buka menu admin"
          className="flex size-11 items-center justify-center rounded-lg border border-(--border-control) focus-visible:[outline:2px_solid_var(--focus-ring)] focus-visible:outline-offset-2"
        >
          <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
        </SheetTrigger>
        <SheetContent
          side="left"
          className="gap-0 overflow-y-auto bg-(--surface) p-0 text-(--text-primary)"
        >
          <SheetTitle className="sr-only">Menu admin</SheetTitle>
          <SheetDescription className="sr-only">
            Navigasi dashboard Ei&apos;s Simple Art
          </SheetDescription>
          <AdminSidebarContent
            namaAdmin={namaAdmin}
            jumlahPesanan={jumlahPesanan}
            onNavigasi={() => setTerbuka(false)}
          />
        </SheetContent>
      </Sheet>
      <p className="truncate text-sm font-semibold">Ei&apos;s Simple Art</p>
    </div>
  );
}