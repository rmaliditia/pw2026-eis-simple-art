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
import CategoryFormFields from "./CategoryFormFields";
import { buatSlug, CONTROL, kirimKategori } from "./categoryUtils";

export default function CategoryFormModal({ open, kategori, urutanBerikutnya, onClose, onSaved }) {
  const isEdit = Boolean(kategori);
  const [nilai, setNilai] = useState({
    nama: kategori?.nama ?? "",
    slug: kategori?.slug ?? "",
    urutan: String(kategori?.urutan ?? urutanBerikutnya),
    deskripsi: kategori?.deskripsi ?? "",
  });
  // Saat edit, slug tidak ikut berubah agar tautan lama tetap hidup
  const [slugManual, setSlugManual] = useState(isEdit);
  const [error, setError] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  function ubah(field, value) {
    if (field === "slug") setSlugManual(true);
    setNilai((lama) => ({
      ...lama,
      [field]: value,
      ...(field === "nama" && !slugManual ? { slug: buatSlug(value) } : {}),
    }));
  }

  async function simpan(event) {
    event.preventDefault();
    const nama = nilai.nama.trim();
    const slug = buatSlug(nilai.slug);
    if (!nama) return setError("Nama kategori belum diisi.");
    if (!slug) return setError("Slug belum diisi. Gunakan huruf atau angka.");

    setError("");
    setMenyimpan(true);
    try {
      await kirimKategori(
        isEdit ? `/api/kategori/${kategori.id}` : "/api/kategori",
        isEdit ? "PATCH" : "POST",
        { nama, slug, deskripsi: nilai.deskripsi.trim(), urutan: Number(nilai.urutan) || 0 },
      );
      onSaved(`Kategori ${nama} berhasil ${isEdit ? "diperbarui" : "ditambahkan"}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setMenyimpan(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(buka) => !buka && !menyimpan && onClose()}>
      <DialogContent showCloseButton={false} className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Kategori" : "Tambah Kategori"}</DialogTitle>
          <DialogDescription>Nama dan slug wajib diisi.</DialogDescription>
        </DialogHeader>
        <form onSubmit={simpan} noValidate className="flex flex-col gap-4">
          <CategoryFormFields nilai={nilai} onUbah={ubah} slugAsli={kategori?.slug} />
          {error && (
            <p role="alert" className="rounded-lg bg-danger-tint p-3 text-sm text-danger">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" className={cn(CONTROL, "px-4")} disabled={menyimpan} onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" className={cn(CONTROL, "px-4")} disabled={menyimpan}>
              {menyimpan ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}