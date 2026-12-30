import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import CategoryRowActions from "./CategoryRowActions";

const HEAD =
  "border-b border-border-warm bg-admin px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground";
const CELL =
  "border-b border-border-warm bg-surface px-4 py-3 group-last:border-b-0 group-hover:bg-admin";

// Kolom identitas baru sticky mulai lg agar area geser di tablet tidak habis
const STICKY_URUTAN = "w-20 min-w-20 max-w-20 lg:sticky lg:left-0 lg:z-10";
const STICKY_NAMA = "lg:sticky lg:left-20 lg:z-10 lg:shadow-sticky";
const STICKY_AKSI =
  "sticky right-0 z-10 text-right shadow-[-6px_0_12px_-6px_color-mix(in_srgb,var(--text-primary)_12%,transparent)]";

export default function CategoryTable({ data, onEdit, onDelete }) {
  return (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full border-separate border-spacing-0 text-left text-sm">
        <caption className="sr-only">Daftar kategori produk</caption>
        <thead>
          <tr>
            <th scope="col" className={cn(HEAD, STICKY_URUTAN)}>
              Urutan
            </th>
            <th scope="col" className={cn(HEAD, STICKY_NAMA)}>
              Nama Kategori
            </th>
            <th scope="col" className={HEAD}>
              Slug
            </th>
            <th scope="col" className={HEAD}>
              Deskripsi Singkat
            </th>
            <th scope="col" className={HEAD}>
              Jumlah Produk
            </th>
            <th scope="col" className={cn(HEAD, STICKY_AKSI)}>
              Aksi
            </th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => {
            const terisi = item._count.produk > 0;

            return (
              <tr key={item.id} className="group">
                <td className={cn(CELL, STICKY_URUTAN, "tabular-nums")}>
                  {item.urutan}
                </td>
                <th
                  scope="row"
                  className={cn(
                    CELL,
                    STICKY_NAMA,
                    "font-medium text-foreground",
                  )}
                >
                  <span className="block w-max max-w-48 break-words">
                    {item.nama}
                  </span>
                </th>
                <td className={cn(CELL, "whitespace-nowrap")}>
                  <Badge variant="outline" className="text-muted-foreground">
                    {item.slug}
                  </Badge>
                </td>
                <td className={cn(CELL, "text-muted-foreground")}>
                  <p className="line-clamp-2 min-w-56">
                    {item.deskripsi || "—"}
                  </p>
                </td>
                <td className={cn(CELL, "whitespace-nowrap tabular-nums")}>
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                      terisi
                        ? "bg-secondary-tint text-secondary"
                        : "border border-border-warm bg-admin text-muted-foreground",
                    )}
                  >
                    {item._count.produk} produk
                  </span>
                </td>
                <td className={cn(CELL, STICKY_AKSI)}>
                  <CategoryRowActions
                    kategori={item}
                    onEdit={onEdit}
                    onDelete={onDelete}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}