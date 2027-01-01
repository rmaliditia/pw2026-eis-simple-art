import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatAngka } from "@/lib/format";
import { cn } from "@/lib/utils";
import CategoryRowActions from "./CategoryRowActions";

export default function CategoryCardList({ data, onEdit, onDelete }) {
  return (
    <ul className="grid grid-cols-1 gap-3 md:hidden">
      {data.map((item) => {
        const jumlahProduk = item._count?.produk ?? 0;
        const terisi = jumlahProduk > 0;

        return (
          <li key={item.id}>
            <Card className="gap-3 rounded-xl border border-border-warm bg-surface p-4 shadow-none ring-0">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <h3 className="text-base leading-snug font-semibold break-words text-foreground">
                    {item.nama}
                  </h3>
                  <Badge
                    variant="outline"
                    className="h-auto w-fit max-w-full border-border-control break-all whitespace-normal text-muted-foreground"
                  >
                    {item.slug}
                  </Badge>
                </div>

                <Badge
                  variant="outline"
                  className={cn(
                    "shrink-0",
                    terisi
                      ? "border-transparent bg-secondary-tint text-secondary"
                      : "border-border-warm bg-admin text-muted-foreground",
                  )}
                >
                  {terisi ? "Terisi Produk" : "Kosong"}
                </Badge>
              </div>

              <p className="text-sm break-words text-muted-foreground">
                {item.deskripsi || "—"}
              </p>

              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Urutan</dt>
                  <dd className="font-medium text-foreground tabular-nums">
                    {formatAngka(item.urutan)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">
                    Jumlah Produk
                  </dt>
                  <dd className="font-medium text-foreground tabular-nums">
                    {formatAngka(jumlahProduk)} produk
                  </dd>
                </div>
              </dl>

              <div className="border-t border-border-warm pt-3 [&>div]:flex-wrap">
                <CategoryRowActions
                  kategori={item}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              </div>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
