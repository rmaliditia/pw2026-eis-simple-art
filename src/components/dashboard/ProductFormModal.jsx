"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, Sparkles, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import ProductFormFields from "./ProductFormFields";
import ProductImageUpload from "./ProductImageUpload";
import {
  buatPayload,
  buatPayloadAI,
  CONTROL,
  isAlatBahan,
  kirimJson,
  nilaiAwal,
  unggahFoto,
  validasiProduk,
} from "./productUtils";

const OUTLINE_SURFACE =
  "border-border-control bg-surface text-foreground hover:bg-admin hover:text-foreground";

const TOMBOL_AI_SAGE =
  "self-start gap-2 rounded-lg border-secondary bg-secondary-tint px-3.5 font-medium text-secondary hover:bg-secondary/15 hover:text-secondary";

export default function ProductFormModal({
  open,
  produk,
  daftarKategori,
  onClose,
  onSaved,
}) {
  const isEdit = Boolean(produk);
  const [nilai, setNilai] = useState(() => nilaiAwal(produk));
  const [error, setError] = useState({});
  const [pesan, setPesan] = useState("");
  const [errorAI, setErrorAI] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);
  const [membuatAI, setMembuatAI] = useState(false);
  const [draf, setDraf] = useState("");
  const pratinjauRef = useRef([]);
  const kategori = daftarKategori.find((k) => k.id === nilai.kategoriId);
  const terkunci = isAlatBahan(kategori);
  const sibuk = menyimpan || membuatAI;

  // Bebaskan memori pratinjau foto saat modal ditutup/unmount
  useEffect(() => {
    const urls = pratinjauRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  // Error sebuah field hilang begitu isinya diubah; kunci flag saat kategori Alat & Bahan dipilih
  function ubah(field, value) {
    setNilai((lama) => {
      const berikutnya = { ...lama, [field]: value };
      if (field === "kategoriId") {
        const kategoriBaru = daftarKategori.find((k) => k.id === value);
        if (isAlatBahan(kategoriBaru)) {
          berikutnya.isHandmade = false;
          berikutnya.bisaCustom = false;
        }
      }
      return berikutnya;
    });
    setError((lama) => ({ ...lama, [field]: undefined }));
    if (field === "nama" || field === "kategoriId" || field === "deskripsi") {
      setErrorAI("");
    }
  }

  function buatItem(file) {
    const url = URL.createObjectURL(file);
    pratinjauRef.current.push(url);
    return { url, path: null, file };
  }

  async function simpan(event) {
    event.preventDefault();
    const salah = validasiProduk(nilai);
    setError(salah);
    if (Object.keys(salah).length > 0) {
      return setPesan("Periksa kembali isian yang ditandai.");
    }

    setPesan("");
    setErrorAI("");
    setMenyimpan(true);
    try {
      // Unggah satu per satu. Hasilnya disimpan agar tidak diunggah ulang jika gagal
      let terkini = nilai;
      if (terkini.foto?.file) {
        terkini = { ...terkini, foto: await unggahFoto(terkini.foto.file) };
        setNilai(terkini);
      }
      for (let i = 0; i < terkini.galeri.length; i += 1) {
        if (!terkini.galeri[i].file) continue;
        const hasil = await unggahFoto(terkini.galeri[i].file);
        terkini = {
          ...terkini,
          galeri: terkini.galeri.map((item, n) => (n === i ? hasil : item)),
        };
        setNilai(terkini);
      }

      const payload = buatPayload(terkini, kategori, produk);
      if (Object.keys(payload).length === 0) {
        return onSaved("Tidak ada perubahan.");
      }
      await kirimJson(
        isEdit ? `/api/produk/${produk.id}` : "/api/produk",
        isEdit ? "PATCH" : "POST",
        payload,
      );
      onSaved(
        `Produk ${terkini.nama.trim()} berhasil ${isEdit ? "diperbarui" : "ditambahkan"}.`,
      );
    } catch (err) {
      setPesan(err.message);
    } finally {
      setMenyimpan(false);
    }
  }

  async function buatDeskripsi() {
    if (nilai.nama.trim().length < 2 || !kategori) {
      return setErrorAI(
        "Isi nama produk (minimal 2 huruf) dan pilih kategori terlebih dahulu.",
      );
    }

    setErrorAI("");
    setPesan("");
    setMembuatAI(true);
    try {
      const hasil = await kirimJson(
        "/api/ai/deskripsi",
        "POST",
        buatPayloadAI(nilai, kategori),
      );
      const teksDraf =
        typeof hasil?.data?.deskripsi === "string"
          ? hasil.data.deskripsi.trim()
          : "";
      if (!teksDraf) {
        throw new Error(
          "Draf deskripsi tidak tersedia saat ini. Silakan isi deskripsi secara manual.",
        );
      }

      // Deskripsi yang sudah diisi tidak ditimpa tanpa persetujuan admin
      if (nilai.deskripsi.trim()) {
        setDraf(teksDraf);
      } else {
        ubah("deskripsi", teksDraf);
      }
    } catch (err) {
      setErrorAI(err.message);
    } finally {
      setMembuatAI(false);
    }
  }

  const tombolAI = (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        variant="outline"
        disabled={sibuk}
        className={cn(CONTROL, TOMBOL_AI_SAGE)}
        onClick={buatDeskripsi}
      >
        {membuatAI ? (
          <Loader2
            className="size-4 shrink-0 animate-spin"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        ) : (
          <Sparkles
            className="size-4 shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        )}
        {membuatAI ? "Membuat deskripsi..." : "Buat Deskripsi Otomatis"}
      </Button>

      {errorAI && (
        <p
          role="alert"
          className="rounded-lg bg-danger-tint p-3 text-sm text-danger"
        >
          {errorAI}
        </p>
      )}
    </div>
  );

  return (
    <Dialog
      open={open}
      disablePointerDismissal
      onOpenChange={(buka) => !buka && !sibuk && !draf && onClose()}
    >
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden border border-border-warm bg-surface p-0 sm:max-w-xl"
      >
        <DialogHeader className="shrink-0 flex-row items-start justify-between gap-3 border-b border-border-warm px-5 py-4 text-left">
          <div className="min-w-0 space-y-1">
            <DialogTitle className="text-base font-semibold text-foreground">
              {isEdit ? "Edit Produk" : "Tambah Produk"}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Kolom bertanda{" "}
              <span aria-hidden="true" className="font-medium text-danger">
                *
              </span>
              <span className="sr-only">bintang</span> wajib diisi.
            </DialogDescription>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={sibuk}
            onClick={onClose}
            aria-label="Tutup modal produk"
            className={cn(
              CONTROL,
              "size-11 shrink-0 rounded-lg text-muted-foreground hover:bg-admin hover:text-foreground",
            )}
          >
            <X className="size-5" strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </DialogHeader>

        <form
          onSubmit={simpan}
          noValidate
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
            {daftarKategori.length === 0 && (
              <p className="rounded-lg bg-danger-tint p-3 text-sm text-danger">
                Belum ada kategori.{" "}
                <Link
                  href="/dashboard/kategori"
                  className="font-medium underline underline-offset-2"
                >
                  Buat kategori dulu
                </Link>
                .
              </p>
            )}

            <fieldset disabled={sibuk} className="flex min-w-0 flex-col gap-4">
              <ProductImageUpload
                foto={nilai.foto}
                galeri={nilai.galeri}
                buatItem={buatItem}
                onUbah={ubah}
                error={error.foto || error.galeri}
              />
              <ProductFormFields
                nilai={nilai}
                error={error}
                onUbah={ubah}
                daftarKategori={daftarKategori}
                terkunci={terkunci}
                tombolAI={tombolAI}
              />
            </fieldset>
          </div>

          {pesan && (
            <p
              role="alert"
              className="shrink-0 border-t border-border-warm bg-danger-tint px-5 py-2.5 text-sm text-danger"
            >
              {pesan}
            </p>
          )}

          <DialogFooter className="mx-0 mb-0 shrink-0 flex-row justify-end gap-2 border-t border-border-warm bg-surface px-5 py-3.5">
            <Button
              type="button"
              variant="outline"
              className={cn(CONTROL, OUTLINE_SURFACE, "px-4")}
              disabled={sibuk}
              onClick={onClose}
            >
              Batal
            </Button>
            <Button
              type="submit"
              className={cn(CONTROL, "px-4")}
              disabled={sibuk}
            >
              {menyimpan ? (
                <>
                  <Loader2
                    className="size-4 animate-spin"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  Menyimpan...
                </>
              ) : (
                "Simpan"
              )}
            </Button>
          </DialogFooter>
        </form>

        <ConfirmDialog
          open={Boolean(draf)}
          onOpenChange={(buka) => !buka && setDraf("")}
          title="Ganti deskripsi dengan draf AI?"
          description={draf}
          confirmLabel="Ganti"
          cancelLabel="Pertahankan"
          onConfirm={() => {
            ubah("deskripsi", draf);
            setDraf("");
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
