import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatAngka } from "@/lib/format";
import { cn } from "@/lib/utils";
import CategoryRowActions from "./CategoryRowActions";
import { LIMIT_KATEGORI } from "./categoryUtils";

const HEAD =
  "border-b border-border-warm bg-admin px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground";
const CELL =
  "border-b border-border-warm bg-surface px-4 py-3 whitespace-nowrap group-last:border-b-0 group-hover:bg-admin";

// Kolom identitas baru sticky mulai lg agar area geser di tablet tidak habis
const STICKY_NAMA = "lg:sticky lg:left-0 lg:z-10 lg:shadow-sticky";
const STICKY_AKSI =
  "sticky right-0 z-10 text-right shadow-[-6px_0_12px_-6px_color-mix(in_srgb,var(--text-primary)_12%,transparent)]";

export default function CategoryTable({
  data,
  page = 1,
  limit = LIMIT_KATEGORI,
  onEdit,
  onDelete,
}) {
  const nomorAwal = (page - 1) * limit;

  return (
    <Card className="hidden gap-0 overflow-x-auto rounded-xl border border-border-warm bg-surface p-0 shadow-none ring-0 md:block">
      <table className="w-full border-separate border-spacing-0 text-left text-sm">
        <caption className="sr-only">Daftar kategori produk</caption>
        <thead>
          <tr>
            <th scope="col" className={cn(HEAD, "w-12 text-center")}>
              No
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
            <th scope="col" className={cn(HEAD, "w-20 text-center")}>
              Urutan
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
          {data.map((item, index) => {
            const jumlahProduk = item._count?.produk ?? 0;
            const terisi = jumlahProduk > 0;
            const nomor = nomorAwal + index + 1;

            return (
              <tr key={item.id} className="group">
                <td
                  className={cn(
                    CELL,
                    "w-12 text-center text-muted-foreground tabular-nums",
                  )}
                >
                  {formatAngka(nomor)}
                </td>
                <th
                  scope="row"
                  className={cn(
                    CELL,
                    STICKY_NAMA,
                    "font-medium whitespace-normal text-foreground",
                  )}
                >
                  <span className="block w-max max-w-48 break-words">
                    {item.nama}
                  </span>
                </th>
                <td className={CELL}>
                  <Badge
                    variant="outline"
                    className="border-border-control text-muted-foreground"
                  >
                    {item.slug}
                  </Badge>
                </td>
                <td
                  className={cn(
                    CELL,
                    "whitespace-normal text-muted-foreground",
                  )}
                >
                  <p className="line-clamp-2 min-w-56">
                    {item.deskripsi || "—"}
                  </p>
                </td>
                <td
                  className={cn(
                    CELL,
                    "w-20 text-center font-medium text-foreground tabular-nums",
                  )}
                >
                  {formatAngka(item.urutan)}
                </td>
                <td className={cn(CELL, "tabular-nums")}>
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                      terisi
                        ? "bg-secondary-tint text-secondary"
                        : "border border-border-warm bg-admin text-muted-foreground",
                    )}
                  >
                    {formatAngka(jumlahProduk)} produk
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
    </Card>
  );
}
