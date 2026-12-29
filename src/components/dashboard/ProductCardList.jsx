import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { FotoProduk, ProductBadges } from "./ProductIdentity";
import ProductRowActions from "./ProductRowActions";
import { infoStok } from "./productUtils";

export default function ProductCardList({ data, ...aksi }) {
  return (
    <ul className="grid grid-cols-1 gap-3 md:hidden">
      {data.map((item) => {
        const stok = infoStok(item.stok);
        return (
          <li key={item.id}>
            <Card className="gap-3 p-4">
              <div className="flex items-start gap-3">
                <FotoProduk url={item.gambarUrl} nama={item.nama} />
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-semibold break-words text-foreground">{item.nama}</h2>
                  <p className="text-xs text-muted-foreground">{item.kategori.nama}</p>
                  <ProductBadges produk={item} />
                </div>
                <Badge variant="outline" className={cn("border-transparent",
                  item.isAktif ? "bg-success-bg text-success-text" : "bg-expired-bg text-expired-text")}>
                  {item.isAktif ? "Aktif" : "Non-aktif"}
                </Badge>
              </div>

              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Harga</dt>
                  <dd className="font-semibold tabular-nums">{formatRupiah(item.harga)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Stok</dt>
                  <dd className="tabular-nums">
                    <span className={cn("rounded-full", stok.className && "px-2 py-0.5", stok.className)}>
                      {stok.label}
                    </span>
                  </dd>
                </div>
              </dl>

              <div className="border-t border-border-warm pt-3 [&>div]:flex-wrap">
                <ProductRowActions produk={item} {...aksi} />
              </div>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}