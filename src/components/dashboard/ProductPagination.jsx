import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CONTROL, hrefProduk } from "./productUtils";

export default function ProductPagination({ total, page, limit, totalPages, filter }) {
  const awal = (page - 1) * limit + 1;
  const akhir = Math.min(page * limit, total);

  return (
    <Card className="flex-row flex-wrap items-center justify-between gap-3 px-4 py-3">
      <p className="text-xs font-medium text-muted-foreground tabular-nums">
        Menampilkan {awal}–{akhir} dari {total} produk
      </p>
      <nav aria-label="Paginasi produk" className="flex flex-wrap gap-2">
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((nomor) => (
          <Button
            key={nomor}
            variant={nomor === page ? "default" : "outline"}
            className={cn(CONTROL, "tabular-nums")}
            nativeButton={false}
            render={
              <Link
                href={hrefProduk({ ...filter, page: nomor })}
                aria-current={nomor === page ? "page" : undefined}
                aria-label={`Halaman ${nomor}`}
              />
            }
          >
            {nomor}
          </Button>
        ))}
      </nav>
    </Card>
  );
}