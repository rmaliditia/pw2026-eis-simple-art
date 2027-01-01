import Link from "next/link";
import { Package, Plus, SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CONTROL } from "./productUtils";

export default function ProductEmptyState({ difilter, onTambah }) {
  const Ikon = difilter ? SearchX : Package;

  return (
    <Card className="items-center gap-3 rounded-xl border border-border-warm bg-surface px-4 py-12 text-center shadow-none ring-0">
      <Ikon
        className="size-10 text-muted-foreground"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <h3 className="text-base font-semibold text-foreground">
        {difilter ? "Produk tidak ditemukan" : "Belum ada produk"}
      </h3>
      <p className="max-w-sm text-sm break-words text-muted-foreground">
        {difilter
          ? "Tidak ada produk yang cocok. Coba kata kunci atau filter lain."
          : "Tambahkan produk pertama agar tampil di toko."}
      </p>
      {difilter ? (
        <Button
          variant="outline"
          className={cn(
            CONTROL,
            "border-border-control bg-surface px-4 text-foreground hover:bg-admin hover:text-foreground",
          )}
          nativeButton={false}
          render={<Link href="/dashboard/produk" />}
        >
          Reset Filter
        </Button>
      ) : (
        <Button
          type="button"
          className={cn(CONTROL, "px-4")}
          onClick={onTambah}
        >
          <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
          Tambah Produk Pertama
        </Button>
      )}
    </Card>
  );
}
