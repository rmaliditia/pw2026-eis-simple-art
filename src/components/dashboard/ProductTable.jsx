import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { FotoProduk, ProductBadges } from "./ProductIdentity";
import ProductRowActions from "./ProductRowActions";
import { infoStok } from "./productUtils";

const HEAD =
  "border-b border-border-warm bg-admin px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground";
const CELL =
  "border-b border-border-warm bg-surface px-4 py-3 whitespace-nowrap group-last:border-b-0 group-hover:bg-admin";
// Kolom identitas baru sticky mulai lg agar area geser di tablet tidak habis
const STICKY_PRODUK = "lg:sticky lg:left-0 lg:z-10 lg:shadow-sticky";
const STICKY_AKSI =
  "sticky right-0 z-10 text-right shadow-[-6px_0_12px_-6px_color-mix(in_srgb,var(--text-primary)_12%,transparent)]";

export default function ProductTable({ data, ...aksi }) {
  return (
    <Card className="hidden gap-0 overflow-x-auto p-0 md:block">
      <table className="w-full border-separate border-spacing-0 text-left text-sm">
        <caption className="sr-only">Daftar produk dan stok</caption>
        <thead>
          <tr>
            <th scope="col" className={cn(HEAD, STICKY_PRODUK)}>Produk</th>
            <th scope="col" className={HEAD}>Kategori</th>
            <th scope="col" className={HEAD}>Harga</th>
            <th scope="col" className={HEAD}>Stok</th>
            <th scope="col" className={HEAD}>Status Tayang</th>
            <th scope="col" className={cn(HEAD, STICKY_AKSI)}>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => {
            const stok = infoStok(item.stok);
            return (
              <tr key={item.id} className="group">
                <th scope="row" className={cn(CELL, STICKY_PRODUK, "font-medium whitespace-normal")}>
                  <div className="flex w-64 items-center gap-3">
                    <FotoProduk url={item.gambarUrl} nama={item.nama} />
                    <div className="min-w-0">
                      <p className="line-clamp-2 break-words text-foreground">{item.nama}</p>
                      <ProductBadges produk={item} />
                    </div>
                  </div>
                </th>
                <td className={CELL}><Badge variant="outline">{item.kategori.nama}</Badge></td>
                <td className={cn(CELL, "font-semibold tabular-nums")}>{formatRupiah(item.harga)}</td>
                <td className={cn(CELL, "tabular-nums")}>
                  <span className={cn("rounded-full px-2 py-1", stok.className)}>{stok.label}</span>
                </td>
                <td className={CELL}>
                  <Badge variant="outline" className={cn("border-transparent",
                    item.isAktif ? "bg-success-bg text-success-text" : "bg-expired-bg text-expired-text")}>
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