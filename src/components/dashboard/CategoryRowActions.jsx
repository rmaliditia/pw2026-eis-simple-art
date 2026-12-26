import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CONTROL } from "./categoryUtils";

export default function CategoryRowActions({ kategori, onEdit, onDelete }) {
  const dipakai = kategori._count.produk > 0;

  return (
    <div className="flex items-center justify-end gap-2">
      <Button
        variant="outline"
        className={cn(CONTROL, "bg-surface px-3")}
        onClick={() => onEdit(kategori)}
        aria-label={`Edit kategori ${kategori.nama}`}
      >
        <Pencil strokeWidth={1.75} aria-hidden="true" />
        Edit
      </Button>
      {/* aria-disabled (bukan disabled) agar tetap bisa diketuk untuk melihat alasannya */}
      <Button
        variant="outline"
        aria-disabled={dipakai || undefined}
        className={cn(
          CONTROL,
          "px-3",
          dipakai
            ? "border-border-warm bg-admin text-muted-foreground"
            : "border-danger bg-surface text-danger hover:bg-danger-tint hover:text-danger",
        )}
        onClick={() => onDelete(kategori)}
        aria-label={`Hapus kategori ${kategori.nama}`}
      >
        <Trash2 strokeWidth={1.75} aria-hidden="true" />
        Hapus
      </Button>
    </div>
  );
}