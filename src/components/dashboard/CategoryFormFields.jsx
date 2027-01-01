import { useId } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  MAX_DESKRIPSI_KATEGORI,
  MAX_NAMA_KATEGORI,
  MAX_SLUG_KATEGORI,
  MAX_URUTAN_KATEGORI,
  SLUG_TERKUNCI,
} from "./categoryUtils";

const INPUT_CLASS =
  "h-11 min-h-11 rounded-lg border-border-control bg-surface text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function TandaWajib() {
  return (
    <>
      <span className="text-danger" aria-hidden="true">
        *
      </span>
      <span className="sr-only"> (wajib diisi)</span>
    </>
  );
}

export default function CategoryFormFields({
  nilai,
  onUbah,
  slugAsli,
  errors = {},
}) {
  const idPrefix = useId();
  const terkunci = slugAsli === SLUG_TERKUNCI;

  const namaId = `${idPrefix}-nama`;
  const namaErrorId = `${idPrefix}-nama-error`;
  const slugId = `${idPrefix}-slug`;
  const slugHelpId = `${idPrefix}-slug-help`;
  const slugErrorId = `${idPrefix}-slug-error`;
  const urutanId = `${idPrefix}-urutan`;
  const urutanHelpId = `${idPrefix}-urutan-help`;
  const urutanErrorId = `${idPrefix}-urutan-error`;
  const deskripsiId = `${idPrefix}-deskripsi`;
  const deskripsiHelpId = `${idPrefix}-deskripsi-help`;
  const deskripsiErrorId = `${idPrefix}-deskripsi-error`;

  const panjangDeskripsi = nilai.deskripsi.length;

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={namaId} className="text-sm font-medium text-foreground">
          Nama Kategori
          <TandaWajib />
        </Label>
        <Input
          id={namaId}
          name="nama"
          required
          aria-required="true"
          autoComplete="off"
          maxLength={MAX_NAMA_KATEGORI}
          placeholder="Contoh: Tas Rajut"
          aria-invalid={Boolean(errors.nama) || undefined}
          aria-describedby={errors.nama ? namaErrorId : undefined}
          className={cn(INPUT_CLASS, errors.nama && "border-danger")}
          value={nilai.nama}
          onChange={(e) => onUbah("nama", e.target.value)}
        />
        {errors.nama && (
          <p id={namaErrorId} className="text-xs font-medium text-danger">
            {errors.nama}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={slugId} className="text-sm font-medium text-foreground">
          Slug
          <TandaWajib />
        </Label>
        <Input
          id={slugId}
          name="slug"
          required
          aria-required="true"
          autoComplete="off"
          maxLength={MAX_SLUG_KATEGORI}
          placeholder="Contoh: tas-rajut"
          readOnly={terkunci}
          aria-invalid={Boolean(errors.slug) || undefined}
          aria-describedby={[slugHelpId, errors.slug && slugErrorId]
            .filter(Boolean)
            .join(" ")}
          className={cn(
            INPUT_CLASS,
            "read-only:bg-admin",
            terkunci && "cursor-not-allowed text-muted-foreground",
            errors.slug && "border-danger",
          )}
          value={nilai.slug}
          onChange={(e) => onUbah("slug", e.target.value)}
        />
        <p id={slugHelpId} className="text-xs text-muted-foreground">
          {terkunci
            ? "Slug ini dikunci karena dipakai untuk aturan produk Alat & Bahan."
            : "Dipakai di alamat halaman, contoh: tas-rajut."}
        </p>
        {errors.slug && (
          <p id={slugErrorId} className="text-xs font-medium text-danger">
            {errors.slug}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label
          htmlFor={urutanId}
          className="text-sm font-medium text-foreground"
        >
          Urutan Tampil
        </Label>
        <Input
          id={urutanId}
          name="urutan"
          type="number"
          min="0"
          max={MAX_URUTAN_KATEGORI}
          step="1"
          inputMode="numeric"
          aria-invalid={Boolean(errors.urutan) || undefined}
          aria-describedby={[urutanHelpId, errors.urutan && urutanErrorId]
            .filter(Boolean)
            .join(" ")}
          className={cn(
            INPUT_CLASS,
            "tabular-nums",
            errors.urutan && "border-danger",
          )}
          value={nilai.urutan}
          onChange={(e) => onUbah("urutan", e.target.value)}
        />
        <p id={urutanHelpId} className="text-xs text-muted-foreground">
          Angka lebih kecil tampil lebih dulu di navigasi katalog.
        </p>
        {errors.urutan && (
          <p id={urutanErrorId} className="text-xs font-medium text-danger">
            {errors.urutan}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label
            htmlFor={deskripsiId}
            className="text-sm font-medium text-foreground"
          >
            Deskripsi Singkat{" "}
            <span className="font-normal text-muted-foreground">
              (opsional)
            </span>
          </Label>
          <span
            aria-hidden="true"
            className="text-xs text-muted-foreground tabular-nums"
          >
            {panjangDeskripsi}/{MAX_DESKRIPSI_KATEGORI}
          </span>
        </div>
        <textarea
          id={deskripsiId}
          name="deskripsi"
          rows={3}
          maxLength={MAX_DESKRIPSI_KATEGORI}
          placeholder="Gambaran singkat koleksi produk dalam kategori ini..."
          aria-invalid={Boolean(errors.deskripsi) || undefined}
          aria-describedby={[
            deskripsiHelpId,
            errors.deskripsi && deskripsiErrorId,
          ]
            .filter(Boolean)
            .join(" ")}
          className={cn(
            "w-full rounded-lg border border-border-control bg-surface px-3 py-2.5 text-base text-foreground placeholder:text-muted-foreground transition-colors focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
            errors.deskripsi && "border-danger",
          )}
          value={nilai.deskripsi}
          onChange={(e) => onUbah("deskripsi", e.target.value)}
        />
        <p id={deskripsiHelpId} className="sr-only">
          Maksimal {MAX_DESKRIPSI_KATEGORI} karakter.
        </p>
        {errors.deskripsi && (
          <p id={deskripsiErrorId} className="text-xs font-medium text-danger">
            {errors.deskripsi}
          </p>
        )}
      </div>
    </>
  );
}
