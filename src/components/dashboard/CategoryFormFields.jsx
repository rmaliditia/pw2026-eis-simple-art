import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SLUG_TERKUNCI } from "./categoryUtils";

export default function CategoryFormFields({ nilai, onUbah, slugAsli }) {
  const terkunci = slugAsli === SLUG_TERKUNCI;

  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor="nama">Nama Kategori</Label>
        <Input id="nama" name="nama" required autoComplete="off" className="h-11"
          value={nilai.nama} onChange={(e) => onUbah("nama", e.target.value)} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="slug">Slug</Label>
        <Input id="slug" name="slug" required autoComplete="off" className="h-11 read-only:bg-admin"
          readOnly={terkunci} aria-describedby="bantuan-slug"
          value={nilai.slug} onChange={(e) => onUbah("slug", e.target.value)} />
        <p id="bantuan-slug" className="text-xs text-muted-foreground">
          {terkunci
            ? "Slug ini dikunci karena dipakai untuk aturan produk Alat & Bahan."
            : "Dipakai di alamat halaman, contoh: tas-rajut."}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="urutan">Urutan</Label>
        <Input id="urutan" name="urutan" type="number" min="0" step="1" inputMode="numeric" className="h-11"
          value={nilai.urutan} onChange={(e) => onUbah("urutan", e.target.value)} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="deskripsi">Deskripsi Singkat (opsional)</Label>
        <textarea id="deskripsi" name="deskripsi" rows={3}
          className="w-full rounded-lg border border-border-control bg-surface px-3 py-2 text-base md:text-sm"
          value={nilai.deskripsi} onChange={(e) => onUbah("deskripsi", e.target.value)} />
      </div>
    </>
  );
}