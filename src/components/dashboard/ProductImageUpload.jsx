"use client";

import { useState } from "react";
import { ImagePlus, X } from "lucide-react";

import { cekFileFoto, MAX_GALERI, TIPE_FOTO } from "./productUtils";

const PILIH =
  "inline-flex min-h-11 cursor-pointer items-center gap-2 self-start rounded-lg border border-border-control bg-surface px-3 text-sm font-medium focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring";

function Pratinjau({ url, label, onHapus }) {
  return (
    <div className="relative size-24">
      {/* Pratinjau bisa berupa blob:, jadi tidak memakai next/image */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={label} className="size-24 rounded-lg border border-border-warm object-cover" />
      {onHapus && (
        <button type="button" onClick={onHapus} aria-label={`Hapus ${label}`}
          className="absolute top-0 right-0 inline-flex size-11 items-center justify-center rounded-lg bg-surface/90 text-danger">
          <X className="size-5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function TombolPilih({ label, multiple, onPilih }) {
  return (
    <label className={PILIH}>
      <ImagePlus className="size-4" strokeWidth={1.75} aria-hidden="true" />
      {label}
      <input type="file" accept={TIPE_FOTO.join(",")} multiple={multiple} className="sr-only"
        onChange={(e) => {
          onPilih([...e.target.files]);
          e.target.value = ""; // agar file yang sama bisa dipilih lagi
        }} />
    </label>
  );
}

export default function ProductImageUpload({ foto, galeri, buatItem, onUbah, error }) {
  const [pesan, setPesan] = useState("");

  // Hanya file yang lolos aturan yang dipakai; belum diunggah sampai disimpan
  function saring(files, sisa) {
    const lolos = files.filter((file) => !cekFileFoto(file));
    const ditolak = files.map(cekFileFoto).find(Boolean);
    setPesan(ditolak || (lolos.length > sisa ? `Foto galeri maksimal ${MAX_GALERI}.` : ""));
    return lolos.slice(0, sisa).map(buatItem);
  }

  return (
    <div className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Foto utama</legend>
        {foto && <Pratinjau url={foto.url} label="Foto utama" />}
        <TombolPilih label={foto ? "Ganti foto" : "Pilih foto"}
          onPilih={(files) => {
            const [item] = saring(files, 1);
            if (item) onUbah("foto", item);
          }} />
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Foto galeri (opsional)</legend>
        <div className="flex flex-wrap gap-2">
          {galeri.map((item, i) => (
            <Pratinjau key={item.url} url={item.url} label={`Foto galeri ${i + 1}`}
              onHapus={() => onUbah("galeri", galeri.filter((_, n) => n !== i))} />
          ))}
        </div>
        {galeri.length < MAX_GALERI && (
          <TombolPilih label="Tambah foto galeri" multiple
            onPilih={(files) => onUbah("galeri", [...galeri, ...saring(files, MAX_GALERI - galeri.length)])} />
        )}
      </fieldset>

      <p className="text-xs text-muted-foreground">JPG, PNG, atau WebP, maksimal 2 MB per foto.</p>
      {(pesan || error) && <p role="alert" className="text-sm text-danger">{pesan || error}</p>}
    </div>
  );
}