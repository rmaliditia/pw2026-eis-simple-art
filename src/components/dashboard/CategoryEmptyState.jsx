import Link from "next/link";
import { Plus, SearchX, Tags } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CONTROL, DEFAULT_STATUS_FILTER } from "./categoryUtils";

function ambilDeskripsiKosong(cari, status) {
  if (cari && status !== DEFAULT_STATUS_FILTER) {
    const labelStatus = status === "kosong" ? "kosong" : "yang terisi produk";
    return `Tidak ada kategori ${labelStatus} dengan kata kunci "${cari}". Coba ubah pencarian atau reset filter.`;
  }
  if (cari) {
    return `Tidak ada nama atau slug kategori yang cocok dengan "${cari}". Coba kata kunci lain.`;
  }
  if (status === "kosong") {
    return "Semua kategori saat ini sudah memiliki produk terdaftar.";
  }
  if (status === "terisi") {
    return "Belum ada kategori yang memiliki produk terdaftar.";
  }
  return "Buat kategori pertama agar produkmu mudah ditemukan pembeli.";
}

export default function CategoryEmptyState({
  cari = "",
  status = DEFAULT_STATUS_FILTER,
  onTambah,
}) {
  const adaFilter = Boolean(cari) || status !== DEFAULT_STATUS_FILTER;
  const Ikon = adaFilter ? SearchX : Tags;

  return (
    <Card className="items-center gap-3 rounded-xl border border-border-warm bg-surface px-4 py-12 text-center shadow-none ring-0">
      <Ikon
        className="size-10 text-muted-foreground"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <h3 className="text-base font-semibold text-foreground">
        {adaFilter ? "Kategori tidak ditemukan" : "Belum ada kategori"}
      </h3>
      <p className="max-w-sm text-sm break-words text-muted-foreground">
        {ambilDeskripsiKosong(cari, status)}
      </p>
      {adaFilter ? (
        <Button
          variant="outline"
          className={cn(
            CONTROL,
            "border-border-control bg-surface px-4 text-foreground hover:bg-admin hover:text-foreground",
          )}
          nativeButton={false}
          render={<Link href="/dashboard/kategori" />}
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
          Tambah Kategori Pertama
        </Button>
      )}
    </Card>
  );
}
