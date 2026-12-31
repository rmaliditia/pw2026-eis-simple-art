import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import CategoryRowActions from "./CategoryRowActions";

export default function CategoryCardList({ data, onEdit, onDelete }) {
  return (
    <ul className="grid grid-cols-1 gap-3 md:hidden">
      {data.map((item) => {
        const terisi = item._count.produk > 0;

        return (
          <li key={item.id}>
            <Card className="gap-3 rounded-xl border border-border-warm bg-surface p-4 shadow-none">
              <div className="flex items-start justify-between gap-3">
                <h3 className="min-w-0 text-base font-semibold break-words text-foreground">
                  {item.nama}
                </h3>
                <Badge
                  variant="outline"
                  className="h-auto max-w-[50%] break-all whitespace-normal text-muted-foreground"
                >
                  {item.slug}
                </Badge>
              </div>

              <p className="text-sm text-muted-foreground">
                {item.deskripsi || "—"}
              </p>

              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Urutan</dt>
                  <dd className="font-medium text-foreground tabular-nums">
                    {item.urutan}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">
                    Jumlah Produk
                  </dt>
                  <dd className="font-medium text-foreground tabular-nums">
                    {item._count.produk} produk
                  </dd>
                </div>
              </dl>

              <div className="flex items-center justify-between gap-3 border-t border-border-warm pt-3">
                <span
                  className={cn(
                    "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
                    terisi
                      ? "bg-secondary-tint text-secondary"
                      : "border border-border-warm bg-admin text-muted-foreground",
                  )}
                >
                  {terisi ? "Terisi Produk" : "Kosong"}
                </span>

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