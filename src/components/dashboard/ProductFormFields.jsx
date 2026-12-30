"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const AREA = "w-full rounded-lg border border-border-control bg-surface px-3 py-2 text-base md:text-sm";

function Field({ id, label, error, children }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p id={`${id}-error`} className="text-sm text-danger">{error}</p>}
    </div>
  );
}

export default function ProductFormFields({ nilai, error, onUbah, daftarKategori, terkunci, tombolAI }) {
  const attr = (field) => ({
    id: field,
    value: nilai[field],
    onChange: (e) => onUbah(field, e.target.value),
    "aria-invalid": error[field] ? true : undefined,
    "aria-describedby": error[field] ? `${field}-error` : undefined,
  });
  const teks = (field, label, props) => (
    <Field id={field} label={label} error={error[field]}>
      <Input className="h-11" autoComplete="off" {...attr(field)} {...props} />
    </Field>
  );
  const centang = (field, label) => (
    <label className="flex min-h-11 items-center gap-2 text-sm">
      <input type="checkbox" className="size-5 accent-primary" checked={nilai[field]}
        onChange={(e) => onUbah(field, e.target.checked)} />
      {label}
    </label>
  );
  const items = daftarKategori.map((k) => ({ value: k.id, label: k.nama }));

  return (
    <>
      {teks("nama", "Nama produk", { maxLength: 150 })}

      <Field id="kategoriId" label="Kategori" error={error.kategoriId}>
        <Select items={items} value={nilai.kategoriId || null}
          onValueChange={(value) => onUbah("kategoriId", value)}>
          <SelectTrigger id="kategoriId" className="w-full data-[size=default]:h-11"
            aria-invalid={error.kategoriId ? true : undefined}>
            <SelectValue placeholder="Pilih kategori" />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value} className="min-h-11">{item.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <div className="grid grid-cols-2 gap-3">
        {teks("harga", "Harga (Rp)", { inputMode: "numeric" })}
        {teks("stok", "Stok", { inputMode: "numeric" })}
      </div>

      <div className="flex flex-wrap gap-x-5">
        {!terkunci && centang("isHandmade", "Handmade")}
        {!terkunci && centang("bisaCustom", "Bisa custom")}
        {centang("isAktif", "Tayang di toko")}
      </div>

      {teks("pilihanWarna", terkunci ? "Varian (pisahkan dengan koma)" : "Pilihan warna (pisahkan dengan koma)",
        { placeholder: terkunci ? "3.0 mm, 4.0 mm" : "Krem, Terakota, Sage" })}
      <div className="grid gap-3 sm:grid-cols-2">
        {teks("bahanBenang", terkunci ? "Bahan / spesifikasi (opsional)" : "Bahan benang (opsional)", { maxLength: 100 })}
        {teks("ukuran", "Ukuran (opsional)", { maxLength: 100 })}
      </div>
      {teks("estimasiHariPo", "Estimasi pre-order, hari (opsional)", { inputMode: "numeric" })}

      <Field id="deskripsi" label="Deskripsi" error={error.deskripsi}>
        <textarea rows={5} maxLength={5000} className={AREA} {...attr("deskripsi")} />
        {tombolAI}
      </Field>

      <Field id="caraPerawatan" label="Cara perawatan (opsional)" error={error.caraPerawatan}>
        <textarea rows={3} maxLength={1000} className={AREA} {...attr("caraPerawatan")} />
      </Field>
    </>
  );
}