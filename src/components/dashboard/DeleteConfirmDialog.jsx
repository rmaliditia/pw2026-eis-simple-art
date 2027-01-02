"use client";

import { useState } from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatAngka } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CONTROL, kirimKategori } from "./categoryUtils";

export default function DeleteConfirmDialog({
  open,
  kategori,
  onClose,
  onDeleted,
}) {
  const [error, setError] = useState("");
  const [menghapus, setMenghapus] = useState(false);

  const jumlah = kategori?._count?.produk ?? 0;
  const dipakai = jumlah > 0;
  const namaKategori = kategori?.nama ?? "";

  async function hapus() {
    if (!kategori?.id || dipakai || menghapus) return;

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
    <Dialog
      open={open}
      disablePointerDismissal
      onOpenChange={(buka) => !buka && !menghapus && onClose()}
    >
      <DialogContent
        showCloseButton={false}
        className="gap-0 overflow-hidden border border-border-warm bg-surface p-0 sm:max-w-md"
      >
        <DialogHeader className="flex-row items-start gap-3 px-5 pt-5 pb-4 text-left">
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex size-11 shrink-0 items-center justify-center rounded-full",
              dipakai
                ? "bg-warning-bg text-warning-text"
                : "bg-danger-tint text-danger",
            )}
          >
            <AlertTriangle size={20} strokeWidth={1.75} />
          </span>

          <div className="min-w-0 flex-1 space-y-1.5 pt-0.5">
            <DialogTitle className="text-base leading-snug font-semibold break-words text-foreground">
              {dipakai
                ? "Kategori belum bisa dihapus"
                : namaKategori
                  ? `Hapus kategori ${namaKategori}?`
                  : "Hapus kategori?"}
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
              {dipakai
                ? `Kategori ini masih dipakai ${formatAngka(jumlah)} produk. Pindahkan produknya dulu sebelum menghapus.`
                : "Kategori yang sudah dihapus tidak bisa dikembalikan."}
            </DialogDescription>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={menghapus}
            onClick={onClose}
            aria-label="Tutup dialog"
            className={cn(
              CONTROL,
              "size-11 shrink-0 rounded-lg text-muted-foreground hover:bg-admin hover:text-foreground",
            )}
          >
            <X aria-hidden="true" strokeWidth={1.75} className="size-5" />
          </Button>
        </DialogHeader>

        {error && (
          <div className="px-5 pb-4">
            <p
              role="alert"
              className="rounded-lg border border-danger/25 bg-danger-tint px-3.5 py-2.5 text-sm font-medium text-danger"
            >
              {error}
            </p>
          </div>
        )}

        <DialogFooter className="mx-0 mb-0 shrink-0 flex-row justify-end gap-2 border-t border-border-warm bg-surface px-5 py-3.5">
          {dipakai ? (
            <Button
              type="button"
              onClick={onClose}
              className={cn(CONTROL, "w-full px-4 sm:w-auto")}
            >
              Mengerti
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={menghapus}
                onClick={onClose}
                className={cn(
                  CONTROL,
                  "border-border-control bg-surface px-4 text-foreground hover:bg-admin hover:text-foreground",
                )}
              >
                Batal
              </Button>
              <Button
                type="button"
                disabled={menghapus}
                onClick={hapus}
                className={cn(
                  CONTROL,
                  "bg-danger px-4 text-destructive-foreground hover:bg-danger/90",
                )}
              >
                {menghapus && (
                  <Loader2
                    size={16}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="animate-spin"
                  />
                )}
                {menghapus ? "Menghapus..." : "Ya, Hapus"}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
