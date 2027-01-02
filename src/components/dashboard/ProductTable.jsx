import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatAngka, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { FotoProduk, ProductBadges } from "./ProductIdentity";
import ProductRowActions from "./ProductRowActions";
import { infoStok, LIMIT_PRODUK } from "./productUtils";

const HEAD =
  "border-b border-border-warm bg-admin px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground";
const CELL =
  "border-b border-border-warm bg-surface px-4 py-3 whitespace-nowrap group-last:border-b-0 group-hover:bg-admin";
// Kolom identitas baru sticky mulai lg agar area geser di tablet tidak habis
const STICKY_PRODUK = "lg:sticky lg:left-0 lg:z-10 lg:shadow-sticky";
const STICKY_AKSI =
  "sticky right-0 z-10 text-right shadow-[-6px_0_12px_-6px_color-mix(in_srgb,var(--text-primary)_12%,transparent)]";

export default function ProductTable({
  data,
  page = 1,
  limit = LIMIT_PRODUK,
  ...aksi
}) {
  const nomorAwal = (page - 1) * limit;

  return (
    <Card className="hidden gap-0 overflow-x-auto rounded-xl border border-border-warm bg-surface p-0 shadow-none ring-0 md:block">
      <table className="w-full border-separate border-spacing-0 text-left text-sm">
        <caption className="sr-only">Daftar produk dan stok</caption>
        <thead>
          <tr>
            <th scope="col" className={cn(HEAD, "w-12 text-center")}>
              No
            </th>
            <th scope="col" className={cn(HEAD, STICKY_PRODUK)}>
              Produk
            </th>
            <th scope="col" className={HEAD}>
              Kategori
            </th>
            <th scope="col" className={HEAD}>
              Harga
            </th>
            <th scope="col" className={HEAD}>
              Stok
            </th>
            <th scope="col" className={HEAD}>
              Status Tayang
            </th>
            <th scope="col" className={cn(HEAD, STICKY_AKSI)}>
              Aksi
            </th>
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => {
            const stok = infoStok(item.stok);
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
                    STICKY_PRODUK,
                    "font-medium whitespace-normal",
                  )}
                >
                  <div className="flex w-64 items-start gap-3">
                    <FotoProduk url={item.gambarUrl} nama={item.nama} />
                    <div className="min-w-0">
                      <p className="line-clamp-2 break-words text-foreground">
                        {item.nama}
                      </p>
                      <ProductBadges produk={item} />
                    </div>
                  </div>
                </th>
                <td className={CELL}>
                  <Badge
                    variant="outline"
                    className="border-border-control text-foreground"
                  >
                    {item.kategori.nama}
                  </Badge>
                </td>
                <td
                  className={cn(
                    CELL,
                    "font-semibold text-foreground tabular-nums",
                  )}
                >
                  {formatRupiah(item.harga)}
                </td>
                <td className={cn(CELL, "text-foreground tabular-nums")}>
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full",
                      stok.className && "px-2 py-0.5 text-xs",
                      stok.className,
                    )}
                  >
                    {stok.label}
                  </span>
                </td>
                <td className={CELL}>
                  <Badge
                    variant="outline"
                    className={cn(
                      "border-transparent",
                      item.isAktif
                        ? "bg-success-bg text-success-text"
                        : "bg-expired-bg text-expired-text",
                    )}
                  >
                    {item.isAktif ? "Aktif" : "Non-aktif"}
                  </Badge>
                </td>
                <td className={cn(CELL, STICKY_AKSI)}>
                  <ProductRowActions produk={item} {...aksi} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
}
