import Link from "next/link";
import { Package, SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CONTROL } from "./productUtils";

export default function ProductEmptyState({ difilter, onTambah }) {
  const Ikon = difilter ? SearchX : Package;

  return (
    <Card className="items-center gap-3 px-4 py-12 text-center">
      <Ikon className="size-10 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
      <h2 className="text-base font-semibold text-foreground">
        {difilter ? "Produk tidak ditemukan" : "Belum ada produk"}
      </h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        {difilter
          ? "Tidak ada produk yang cocok. Coba kata kunci atau filter lain."
          : "Tambahkan produk pertama agar tampil di toko."}
      </p>
      {difilter ? (
        <Button variant="outline" className={cn(CONTROL, "px-4")} nativeButton={false}
          render={<Link href="/dashboard/produk" />}>
          Reset Filter
        </Button>
      ) : (
        <Button className={cn(CONTROL, "px-4")} onClick={onTambah}>
          + Tambah Produk Pertama
        </Button>
      )}
    </Card>
  );
}