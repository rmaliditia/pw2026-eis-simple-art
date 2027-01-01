"use client";

import { useState } from "react";
import { Loader2, X } from "lucide-react";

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
import {
  buatSlug,
  CONTROL,
  kirimKategori,
  MAX_DESKRIPSI_KATEGORI,
  MAX_NAMA_KATEGORI,
  MAX_SLUG_KATEGORI,
  MAX_URUTAN_KATEGORI,
  SLUG_TERKUNCI,
} from "./categoryUtils";

const FIELD_KEYS = ["nama", "slug", "urutan", "deskripsi"];

function ekstrakFieldErrors(details) {
  if (!details || typeof details !== "object") return {};
  const hasil = {};
  for (const key of FIELD_KEYS) {
    const nilai = details[key];
    if (typeof nilai === "string" && nilai.trim()) {
      hasil[key] = nilai.trim();
    } else if (Array.isArray(nilai) && typeof nilai[0] === "string") {
      hasil[key] = nilai[0];
    }
  }
  return hasil;
}

export default function CategoryFormModal({
  open,
  kategori,
  urutanBerikutnya = 1,
  onClose,
  onSaved,
}) {
  const isEdit = Boolean(kategori);
  const slugTerkunci = kategori?.slug === SLUG_TERKUNCI;

  const [nilai, setNilai] = useState({
    nama: kategori?.nama ?? "",
    slug: kategori?.slug ?? "",
    urutan: String(kategori?.urutan ?? urutanBerikutnya),
    deskripsi: kategori?.deskripsi ?? "",
  });
  // Saat edit, slug tidak ikut berubah agar tautan lama tetap hidup
  const [slugManual, setSlugManual] = useState(isEdit);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  function ubah(field, value) {
    if (field === "slug" && slugTerkunci) return;
    if (field === "slug") setSlugManual(true);

    setNilai((lama) => ({
      ...lama,
      [field]: value,
      ...(field === "nama" && !slugManual && !slugTerkunci
        ? { slug: buatSlug(value) }
        : {}),
    }));

    setFieldErrors((lama) => {
      const hapusSlug = field === "nama" && !slugManual && !slugTerkunci;
      if (!lama[field] && !(hapusSlug && lama.slug)) return lama;
      const baru = { ...lama };
      delete baru[field];
      if (hapusSlug) delete baru.slug;
      return baru;
    });
    if (error) setError("");
  }

  function validasiLokal() {
    const errors = {};
    const nama = nilai.nama.trim().replace(/\s+/g, " ");
    const slug = slugTerkunci ? kategori.slug : buatSlug(nilai.slug);
    const deskripsi = nilai.deskripsi.trim();
    const rawUrutan = String(nilai.urutan ?? "").trim();

    if (!nama) {
      errors.nama = "Nama kategori wajib diisi.";
    } else if (nama.length > MAX_NAMA_KATEGORI) {
      errors.nama = `Nama kategori maksimal ${MAX_NAMA_KATEGORI} karakter.`;
    }

    if (!slug) {
      errors.slug = "Slug wajib diisi menggunakan huruf atau angka.";
    } else if (slug.length > MAX_SLUG_KATEGORI) {
      errors.slug = `Slug maksimal ${MAX_SLUG_KATEGORI} karakter.`;
    }

    let urutan = 0;
    if (rawUrutan !== "") {
      if (!/^\d+$/.test(rawUrutan)) {
        errors.urutan = "Urutan harus berupa angka bulat 0 atau lebih.";
      } else {
        const parsed = Number(rawUrutan);
        if (!Number.isInteger(parsed) || parsed > MAX_URUTAN_KATEGORI) {
          errors.urutan = "Urutan melebihi batas angka yang diizinkan.";
        } else {
          urutan = parsed;
        }
      }
    }

    if (deskripsi.length > MAX_DESKRIPSI_KATEGORI) {
      errors.deskripsi = `Deskripsi maksimal ${MAX_DESKRIPSI_KATEGORI} karakter.`;
    }

    return {
      errors,
      payload: { nama, slug, deskripsi, urutan },
    };
  }

  async function simpan(event) {
    event.preventDefault();
    const { errors, payload } = validasiLokal();

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setError("Periksa kembali kolom yang ditandai merah.");
      return;
    }

    setFieldErrors({});
    setError("");
    setMenyimpan(true);
    try {
      await kirimKategori(
        isEdit ? `/api/kategori/${kategori.id}` : "/api/kategori",
        isEdit ? "PATCH" : "POST",
        payload,
      );
      onSaved(
        `Kategori ${payload.nama} berhasil ${isEdit ? "diperbarui" : "ditambahkan"}.`,
      );
    } catch (err) {
      const detailField = ekstrakFieldErrors(err.details);
      if (Object.keys(detailField).length > 0) {
        setFieldErrors(detailField);
        setError(err.summary || "Periksa kembali data kategori.");
      } else {
        setError(err.message);
      }
    } finally {
      setMenyimpan(false);
    }
  }

  return (
    <Dialog
      open={open}
      disablePointerDismissal
      onOpenChange={(buka) => !buka && !menyimpan && onClose()}
    >
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden border border-border-warm bg-surface p-0 sm:max-w-md"
      >
        <DialogHeader className="shrink-0 flex-row items-start justify-between gap-3 border-b border-border-warm px-5 py-4 text-left">
          <div className="min-w-0 space-y-1">
            <DialogTitle className="text-base font-semibold text-foreground">
              {isEdit ? "Edit Kategori" : "Tambah Kategori"}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Kolom bertanda <span className="text-danger">*</span> wajib diisi.
            </DialogDescription>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={menyimpan}
            onClick={onClose}
            aria-label="Tutup modal kategori"
            className={cn(
              CONTROL,
              "size-11 shrink-0 rounded-lg text-muted-foreground hover:bg-admin hover:text-foreground",
            )}
          >
            <X aria-hidden="true" strokeWidth={1.75} className="size-5" />
          </Button>
        </DialogHeader>

        <form
          onSubmit={simpan}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            <fieldset disabled={menyimpan} className="flex flex-col gap-4">
              <legend className="sr-only">
                {isEdit ? "Formulir edit kategori" : "Formulir tambah kategori"}
              </legend>

              <CategoryFormFields
                nilai={nilai}
                onUbah={ubah}
                slugAsli={kategori?.slug}
                errors={fieldErrors}
              />

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-danger/25 bg-danger-tint px-3.5 py-2.5 text-sm font-medium text-danger"
                >
                  {error}
                </p>
              )}
            </fieldset>
          </div>

          <DialogFooter className="mx-0 mb-0 shrink-0 flex-row justify-end gap-2 border-t border-border-warm bg-surface px-5 py-3.5">
            <Button
              type="button"
              variant="outline"
              disabled={menyimpan}
              onClick={onClose}
              className={cn(
                CONTROL,
                "border-border-control bg-surface px-4 text-foreground hover:bg-admin hover:text-foreground",
              )}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={menyimpan}
              className={cn(CONTROL, "px-4")}
            >
              {menyimpan && (
                <Loader2
                  size={16}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="animate-spin"
                />
              )}
              {menyimpan ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
