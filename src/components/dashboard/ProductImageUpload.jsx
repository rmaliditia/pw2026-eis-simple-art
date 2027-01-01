"use client";

import { useId, useState } from "react";
import { ImagePlus, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { cekFileFoto, CONTROL, MAX_GALERI, TIPE_FOTO } from "./productUtils";

const PILIH =
  "inline-flex min-h-11 min-w-11 cursor-pointer items-center gap-2 self-start rounded-lg border border-border-control bg-surface px-3 text-sm font-medium text-foreground transition-colors hover:bg-admin focus-within:outline-solid focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus-ring has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50";

function Pratinjau({ url, label, onHapus }) {
  return (
    <div className="relative size-24 shrink-0">
      {/* Pratinjau bisa berupa blob:, jadi tidak memakai next/image */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt={label}
        className="size-24 rounded-lg border border-border-warm bg-admin object-cover"
      />
      {onHapus && (
        <button
          type="button"
          onClick={onHapus}
          aria-label={`Hapus ${label}`}
          title={`Hapus ${label}`}
          className={cn(
            CONTROL,
            "absolute top-0 right-0 inline-flex size-11 items-center justify-center rounded-lg border border-danger bg-surface text-danger shadow-sm transition-colors hover:bg-danger-tint disabled:pointer-events-none disabled:opacity-50",
          )}
        >
          <X className="size-5" strokeWidth={2} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function TombolPilih({
  label,
  multiple = false,
  required = false,
  invalid = false,
  describedBy,
  onPilih,
}) {
  return (
    <label className={cn(PILIH, invalid && "border-danger")}>
      <ImagePlus
        className="size-4 shrink-0"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <span>{label}</span>
      <input
        type="file"
        accept={TIPE_FOTO.join(",")}
        multiple={multiple}
        aria-required={required ? "true" : undefined}
        aria-invalid={invalid ? "true" : undefined}
        aria-describedby={describedBy}
        className="sr-only"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length > 0) onPilih(files);
          e.target.value = ""; // agar file yang sama bisa dipilih lagi
        }}
      />
    </label>
  );
}

export default function ProductImageUpload({
  foto,
  galeri,
  buatItem,
  onUbah,
  error,
}) {
  const idPrefix = useId();
  const [pesan, setPesan] = useState("");
  const pesanError = pesan || error;
  const hintId = `${idPrefix}-hint`;
  const errorId = `${idPrefix}-error`;
  const describedBy = pesanError ? `${hintId} ${errorId}` : hintId;

  // Hanya file yang lolos aturan yang dipakai; belum diunggah sampai disimpan
  function saring(files, sisa) {
    const lolos = files.filter((file) => !cekFileFoto(file));
    const ditolak = files.map(cekFileFoto).find(Boolean);
    setPesan(
      ditolak ||
        (lolos.length > sisa ? `Foto galeri maksimal ${MAX_GALERI}.` : ""),
    );
    return lolos.slice(0, sisa).map(buatItem);
  }

  return (
    <div className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium text-foreground">
          Foto utama{" "}
          <span aria-hidden="true" className="text-danger">
            *
          </span>
          <span className="sr-only"> (wajib diisi)</span>
        </legend>
        {foto && <Pratinjau url={foto.url} label="Foto utama" />}
        <TombolPilih
          label={foto ? "Ganti foto" : "Pilih foto"}
          required
          invalid={Boolean(!foto && error)}
          describedBy={describedBy}
          onPilih={(files) => {
            const [item] = saring(files, 1);
            if (item) onUbah("foto", item);
          }}
        />
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium text-foreground">
          Foto galeri{" "}
          <span className="font-normal text-muted-foreground tabular-nums">
            (opsional, {galeri.length}/{MAX_GALERI})
          </span>
        </legend>
        {galeri.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {galeri.map((item, i) => (
              <Pratinjau
                key={`${item.url}-${i}`}
                url={item.url}
                label={`Foto galeri ${i + 1}`}
                onHapus={() => {
                  setPesan("");
                  onUbah(
                    "galeri",
                    galeri.filter((_, n) => n !== i),
                  );
                }}
              />
            ))}
          </div>
        )}
        {galeri.length < MAX_GALERI && (
          <TombolPilih
            label="Tambah foto galeri"
            multiple
            describedBy={describedBy}
            onPilih={(files) => {
              const tambahan = saring(files, MAX_GALERI - galeri.length);
              if (tambahan.length > 0)
                onUbah("galeri", [...galeri, ...tambahan]);
            }}
          />
        )}
      </fieldset>

      <p id={hintId} className="text-xs text-muted-foreground">
        JPG, PNG, atau WebP, maksimal 2 MB per foto.
      </p>
      {pesanError && (
        <p id={errorId} role="alert" className="text-sm text-danger">
          {pesanError}
        </p>
      )}
    </div>
  );
}
