"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { CONTROL, kirimKategori } from "./categoryUtils";

export default function DeleteConfirmDialog({ open, kategori, onClose, onDeleted }) {
  const [error, setError] = useState("");
  const [menghapus, setMenghapus] = useState(false);
  const jumlah = kategori?._count?.produk ?? 0;
  const dipakai = jumlah > 0;

  async function hapus() {
    setError("");
    setMenghapus(true);
    try {
      await kirimKategori(`/api/kategori/${kategori.id}`, "DELETE");
      onDeleted(`Kategori ${kategori.nama} berhasil dihapus.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setMenghapus(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(buka) => !buka && !menghapus && onClose()}>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle className="leading-snug break-words">
            {dipakai ? "Kategori belum bisa dihapus" : `Hapus kategori ${kategori?.nama}?`}
          </DialogTitle>
          <DialogDescription>
            {dipakai
              ? `Kategori ini masih dipakai ${jumlah} produk. Pindahkan produknya dulu sebelum menghapus.`
              : "Kategori yang sudah dihapus tidak bisa dikembalikan."}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <p role="alert" className="rounded-lg bg-danger-tint p-3 text-sm text-danger">
            {error}
          </p>
        )}

        <DialogFooter>
          <Button variant="outline" className={cn(CONTROL, "px-4")} disabled={menghapus} onClick={onClose}>
            {dipakai ? "Mengerti" : "Batal"}
          </Button>
          {!dipakai && (
            <Button
              className={cn(CONTROL, "bg-danger px-4 text-destructive-foreground hover:bg-danger/90")}
              disabled={menghapus}
              onClick={hapus}
            >
              {menghapus ? "Menghapus..." : "Ya, Hapus"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}