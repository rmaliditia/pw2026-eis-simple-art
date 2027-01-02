"use client";

import { Info } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const AREA =
  "w-full rounded-lg border border-border-control bg-surface px-3 py-2 text-base text-foreground placeholder:text-muted-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm";

function gabungDescribedBy(...ids) {
  const hasil = ids.filter(Boolean).join(" ");
  return hasil || undefined;
}

function Field({ id, label, required = false, hint, error, children }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={id}>
        <span>
          {label}
          {required && (
            <>
              {" "}
              <span aria-hidden="true" className="text-danger">
                *
              </span>
              <span className="sr-only"> (wajib diisi)</span>
            </>
          )}
        </span>
      </Label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export default function ProductFormFields({
  nilai,
  error,
  onUbah,
  daftarKategori,
  terkunci,
  tombolAI,
}) {
  const attr = (field, { hint, required = false } = {}) => ({
    id: field,
    value: nilai[field],
    onChange: (e) => onUbah(field, e.target.value),
    "aria-required": required ? "true" : undefined,
    "aria-invalid": error[field] ? true : undefined,
    "aria-describedby": gabungDescribedBy(
      hint && `${field}-hint`,
      error[field] && `${field}-error`,
    ),
  });

  const teks = (field, label, { hint, required = false, ...props } = {}) => (
    <Field
      id={field}
      label={label}
      required={required}
      hint={hint}
      error={error[field]}
    >
      <Input
        className="h-11 min-h-11 border-border-control bg-surface"
        autoComplete="off"
        {...attr(field, { hint, required })}
        {...props}
      />
    </Field>
  );

  const centang = (field, label, dikunci = false) => (
    <label
      className={cn(
        "flex min-h-11 items-center gap-2 text-sm text-foreground",
        dikunci
          ? "cursor-not-allowed text-muted-foreground opacity-70"
          : "cursor-pointer",
      )}
    >
      <input
        type="checkbox"
        className="size-5 accent-primary disabled:cursor-not-allowed disabled:opacity-60"
        checked={dikunci ? false : nilai[field]}
        disabled={dikunci}
        aria-describedby={dikunci ? "info-alat-bahan" : undefined}
        onChange={(e) => onUbah(field, e.target.checked)}
      />
      <span>{label}</span>
    </label>
  );

  const items = daftarKategori.map((k) => ({ value: k.id, label: k.nama }));

  return (
    <>
      {teks("nama", "Nama produk", {
        required: true,
        maxLength: 150,
        hint: "Untuk produk custom khusus, hindari mencantumkan nama atau nomor HP pembeli di judul.",
      })}

      <Field id="kategoriId" label="Kategori" required error={error.kategoriId}>
        <Select
          items={items}
          value={nilai.kategoriId || null}
          onValueChange={(value) => onUbah("kategoriId", value ?? "")}
        >
          <SelectTrigger
            id="kategoriId"
            className="min-h-11 w-full border-border-control bg-surface data-[size=default]:h-11"
            aria-required="true"
            aria-invalid={error.kategoriId ? true : undefined}
            aria-describedby={error.kategoriId ? "kategoriId-error" : undefined}
          >
            <SelectValue placeholder="Pilih kategori" />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            {items.map((item) => (
              <SelectItem
                key={item.value}
                value={item.value}
                className="min-h-11"
              >
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <div className="grid grid-cols-2 gap-3">
        {teks("harga", "Harga (Rp)", { required: true, inputMode: "numeric" })}
        {teks("stok", "Stok", { required: true, inputMode: "numeric" })}
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-x-5">
          {centang("isHandmade", "Handmade", terkunci)}
          {centang("bisaCustom", "Bisa custom", terkunci)}
          {centang("isAktif", "Tayang di toko")}
        </div>

        {terkunci && (
          <p
            id="info-alat-bahan"
            className="flex items-start gap-2 rounded-lg border border-border-warm bg-admin px-3 py-2 text-xs text-muted-foreground"
          >
            <Info
              className="mt-0.5 size-4 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>
              Kategori Alat &amp; Bahan otomatis bukan produk handmade dan tidak
              menerima pesanan custom.
            </span>
          </p>
        )}
      </div>

      {teks(
        "pilihanWarna",
        terkunci
          ? "Varian (pisahkan dengan koma)"
          : "Pilihan warna (pisahkan dengan koma)",
        { placeholder: terkunci ? "3.0 mm, 4.0 mm" : "Krem, Terakota, Sage" },
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {teks(
          "bahanBenang",
          terkunci
            ? "Bahan / spesifikasi (opsional)"
            : "Bahan benang (opsional)",
          { maxLength: 100 },
        )}
        {teks("ukuran", "Ukuran (opsional)", { maxLength: 100 })}
      </div>

      {teks("estimasiHariPo", "Estimasi pre-order, hari (opsional)", {
        inputMode: "numeric",
      })}

      <Field id="deskripsi" label="Deskripsi" required error={error.deskripsi}>
        <textarea
          rows={5}
          maxLength={5000}
          className={AREA}
          {...attr("deskripsi", { required: true })}
        />
        {tombolAI}
      </Field>

      <Field
        id="caraPerawatan"
        label="Cara perawatan (opsional)"
        error={error.caraPerawatan}
      >
        <textarea
          rows={3}
          maxLength={1000}
          className={AREA}
          {...attr("caraPerawatan")}
        />
      </Field>
    </>
  );
}
