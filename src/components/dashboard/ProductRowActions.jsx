import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CONTROL } from "./productUtils";

export default function ProductRowActions({ produk, onEdit, onDelete }) {
  return (
    <div className="flex items-center justify-end gap-2">
      <Button
        type="button"
        variant="outline"
        className={cn(
          CONTROL,
          "border-border-control bg-surface px-3 text-foreground hover:bg-admin hover:text-foreground",
        )}
        onClick={() => onEdit(produk)}
        title={`Edit ${produk.nama}`}
        aria-label={`Edit ${produk.nama}`}
      >
        <Pencil size={16} strokeWidth={1.75} aria-hidden="true" />
        Edit
      </Button>

      <Button
        type="button"
        variant="outline"
        className={cn(
          CONTROL,
          "border-danger bg-surface px-3 text-danger hover:bg-danger-tint hover:text-danger",
        )}
        onClick={() => onDelete(produk)}
        title={`Hapus ${produk.nama}`}
        aria-label={`Hapus ${produk.nama}`}
      >
        <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
        <span className="md:sr-only">Hapus</span>
      </Button>
    </div>
  );
}
