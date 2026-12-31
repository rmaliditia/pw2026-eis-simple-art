import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CONTROL } from "./categoryUtils";

export default function CategoryRowActions({ kategori, onEdit, onDelete }) {
  const jumlahProduk = kategori._count.produk;
  const dipakai = jumlahProduk > 0;

  return (
    <div className="flex items-center justify-end gap-2">
      <Button
        type="button"
        variant="outline"
        size="icon"
        className={cn(
          CONTROL,
          "size-11 border-border-control bg-surface text-foreground hover:bg-admin hover:text-foreground",
        )}
        onClick={() => onEdit(kategori)}
        title={`Edit kategori ${kategori.nama}`}
        aria-label={`Edit kategori ${kategori.nama}`}
      >
        <Pencil size={16} strokeWidth={1.75} aria-hidden="true" />
      </Button>

      {/* aria-disabled (bukan disabled) agar tetap bisa diketuk untuk melihat alasannya */}
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-disabled={dipakai || undefined}
        className={cn(
          CONTROL,
          "size-11",
          dipakai
            ? "border-border-control bg-admin text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            : "border-danger bg-surface text-danger hover:bg-danger-tint hover:text-danger",
        )}
        onClick={() => onDelete(kategori)}
        title={
          dipakai
            ? `Tidak dapat dihapus: masih dipakai ${jumlahProduk} produk`
            : `Hapus kategori ${kategori.nama}`
        }
        aria-label={
          dipakai
            ? `Hapus kategori ${kategori.nama}, tidak tersedia karena masih dipakai ${jumlahProduk} produk`
            : `Hapus kategori ${kategori.nama}`
        }
      >
        <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
      </Button>
    </div>
  );
}