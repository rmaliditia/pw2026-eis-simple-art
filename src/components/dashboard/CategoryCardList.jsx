import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import CategoryRowActions from "./CategoryRowActions";

export default function CategoryCardList({ data, onEdit, onDelete }) {
  return (
    <ul className="grid grid-cols-1 gap-3 md:hidden">
      {data.map((item) => (
        <li key={item.id}>
          <Card className="gap-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <h2 className="min-w-0 text-base font-semibold break-words text-foreground">
                {item.nama}
              </h2>
              <Badge variant="outline" className="h-auto max-w-[50%] break-all whitespace-normal text-muted-foreground">
                {item.slug}
              </Badge>
            </div>

            <p className="text-sm text-muted-foreground">{item.deskripsi || "—"}</p>

            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Urutan</dt>
                <dd className="font-medium tabular-nums">{item.urutan}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Jumlah Produk</dt>
                <dd className="font-medium tabular-nums">{item._count.produk} produk</dd>
              </div>
            </dl>

            <div className="border-t border-border-warm pt-3">
              <CategoryRowActions kategori={item} onEdit={onEdit} onDelete={onDelete} />
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}