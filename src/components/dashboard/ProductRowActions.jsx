import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CONTROL } from "./productUtils";

export default function ProductRowActions({ produk, onEdit, onDelete }) {
  return (
    <div className="flex items-center justify-end gap-2">
      <Button variant="outline" className={cn(CONTROL, "bg-surface px-3")}
        onClick={() => onEdit(produk)} aria-label={`Edit ${produk.nama}`}>
        <Pencil strokeWidth={1.75} aria-hidden="true" />
        Edit
      </Button>
      <Button variant="outline"
        className={cn(CONTROL, "border-danger bg-surface px-3 text-danger hover:bg-danger-tint hover:text-danger")}
        onClick={() => onDelete(produk)} aria-label={`Hapus ${produk.nama}`} title="Hapus">
        <Trash2 strokeWidth={1.75} aria-hidden="true" />
        <span className="md:sr-only">Hapus</span>
      </Button>
    </div>
  );
}