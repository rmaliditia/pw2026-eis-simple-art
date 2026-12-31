"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import ProductFormFields from "./ProductFormFields";
import ProductImageUpload from "./ProductImageUpload";
import {
  buatPayload, buatPayloadAI, CONTROL, isAlatBahan, kirimJson, nilaiAwal, unggahFoto, validasiProduk,
} from "./productUtils";

export default function ProductFormModal({ open, produk, daftarKategori, onClose, onSaved }) {
  const isEdit = Boolean(produk);
  const [nilai, setNilai] = useState(() => nilaiAwal(produk));
  const [error, setError] = useState({});
  const [pesan, setPesan] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);
  const [membuatAI, setMembuatAI] = useState(false);
  const [draf, setDraf] = useState("");
  const pratinjauRef = useRef([]);
  const kategori = daftarKategori.find((k) => k.id === nilai.kategoriId);
  const sibuk = menyimpan || membuatAI;

  // Bebaskan memori pratinjau foto
  useEffect(() => () => pratinjauRef.current.forEach((url) => URL.revokeObjectURL(url)), []);

  // Error sebuah field hilang begitu isinya diubah
  function ubah(field, value) {
    setNilai((lama) => ({ ...lama, [field]: value }));
    setError((lama) => ({ ...lama, [field]: undefined }));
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
    if (Object.keys(salah).length > 0) return setPesan("Periksa kembali isian yang ditandai.");

    setPesan("");
    setMenyimpan(true);
    try {
      // Unggah satu per satu. Hasilnya disimpan agar tidak diunggah ulang jika gagal
      let terkini = nilai;
      if (terkini.foto.file) {
        terkini = { ...terkini, foto: await unggahFoto(terkini.foto.file) };
        setNilai(terkini);
      }
      for (let i = 0; i < terkini.galeri.length; i += 1) {
        if (!terkini.galeri[i].file) continue;
        const hasil = await unggahFoto(terkini.galeri[i].file);
        terkini = { ...terkini, galeri: terkini.galeri.map((item, n) => (n === i ? hasil : item)) };
        setNilai(terkini);
      }

      const payload = buatPayload(terkini, kategori, produk);
      if (Object.keys(payload).length === 0) return onSaved("Tidak ada perubahan.");
      await kirimJson(isEdit ? `/api/produk/${produk.id}` : "/api/produk", isEdit ? "PATCH" : "POST", payload);
      onSaved(`Produk ${terkini.nama.trim()} berhasil ${isEdit ? "diperbarui" : "ditambahkan"}.`);
    } catch (err) {
      setPesan(err.message);
    } finally {
      setMenyimpan(false);
    }
  }

  async function buatDeskripsi() {
    if (nilai.nama.trim().length < 2 || !kategori) {
      return setPesan("Isi nama produk (min. 2 huruf) dan pilih kategori dulu.");
    }
    setPesan("");
    setMembuatAI(true);
    try {
      const hasil = await kirimJson("/api/ai/deskripsi", "POST", buatPayloadAI(nilai, kategori));
      // Deskripsi yang sudah diisi tidak ditimpa tanpa persetujuan
      if (nilai.deskripsi.trim()) setDraf(hasil.data.deskripsi);
      else ubah("deskripsi", hasil.data.deskripsi);
    } catch (err) {
      setPesan(err.message);
    } finally {
      setMembuatAI(false);
    }
  }

  const tombolAI = (
    <Button type="button" variant="outline" className={cn(CONTROL, "self-start px-3")} onClick={buatDeskripsi}>
      <Sparkles strokeWidth={1.75} aria-hidden="true" />
      {membuatAI ? "Membuat deskripsi..." : "Buat Deskripsi Otomatis"}
    </Button>
  );

  return (
    <Dialog open={open} disablePointerDismissal onOpenChange={(buka) => !buka && !menyimpan && onClose()}>
      <DialogContent showCloseButton={false} className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Produk" : "Tambah Produk"}</DialogTitle>
          <DialogDescription>Foto utama, nama, kategori, harga, dan deskripsi wajib diisi.</DialogDescription>
        </DialogHeader>

        {daftarKategori.length === 0 && (
          <p className="text-sm text-danger">
            Belum ada kategori.{" "}
            <Link href="/dashboard/kategori" className="underline">Buat kategori dulu</Link>.
          </p>
        )}

        <form onSubmit={simpan} noValidate className="flex min-w-0 flex-col gap-4">
          <fieldset disabled={sibuk} className="flex min-w-0 flex-col gap-4">
            <ProductImageUpload foto={nilai.foto} galeri={nilai.galeri} buatItem={buatItem}
              onUbah={ubah} error={error.foto || error.galeri} />
            <ProductFormFields nilai={nilai} error={error} onUbah={ubah} daftarKategori={daftarKategori}
              terkunci={isAlatBahan(kategori)} tombolAI={tombolAI} />
          </fieldset>

          {pesan && (
            <p role="alert" className="rounded-lg bg-danger-tint p-3 text-sm text-danger">{pesan}</p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" className={cn(CONTROL, "px-4")} disabled={menyimpan} onClick={onClose}>
              Batal
            </Button>
            <Button type="submit" className={cn(CONTROL, "px-4")} disabled={sibuk}>
              {menyimpan ? "Menyimpan..." : "Simpan"}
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