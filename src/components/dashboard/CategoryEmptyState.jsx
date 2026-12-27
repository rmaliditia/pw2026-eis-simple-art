import Link from "next/link";
import { SearchX, Tags } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CONTROL } from "./categoryUtils";

export default function CategoryEmptyState({ cari, onTambah }) {
  const Ikon = cari ? SearchX : Tags;

  return (
    <Card className="items-center gap-3 px-4 py-12 text-center">
      <Ikon className="size-10 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
      <h2 className="text-base font-semibold text-foreground">
        {cari ? "Kategori tidak ditemukan" : "Belum ada kategori"}
      </h2>
      <p className="max-w-sm text-sm break-words text-muted-foreground">
        {cari
          ? `Tidak ada nama kategori yang cocok dengan "${cari}". Coba kata lain.`
          : "Buat kategori pertama agar produkmu mudah ditemukan pembeli."}
      </p>
      {cari ? (
        <Button
          variant="outline"
          className={cn(CONTROL, "px-4")}
          nativeButton={false}
          render={<Link href="/dashboard/kategori" />}
        >
          Reset Pencarian
        </Button>
      ) : (
        <Button className={cn(CONTROL, "px-4")} onClick={onTambah}>
          + Tambah Kategori Pertama
        </Button>
      )}
    </Card>
  );
}