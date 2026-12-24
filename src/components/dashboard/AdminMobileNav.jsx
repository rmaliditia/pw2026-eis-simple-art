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
    <Sheet open={terbuka} onOpenChange={setTerbuka}>
      <SheetTrigger
        aria-label="Buka menu admin"
        className="-ml-2 inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-(--text-primary) transition-colors duration-150 hover:bg-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
      >
        <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
      </SheetTrigger>
      <SheetContent
        side="left"
        className="gap-0 overflow-y-auto bg-surface p-0 text-(--text-primary)"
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
  );
}
