import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CONTROL, hrefProduk } from "./productUtils";

const OUTLINE_SURFACE =
  "border-border-control bg-surface text-foreground hover:bg-admin hover:text-foreground";

export default function ProductPagination({
  total,
  page,
  limit,
  totalPages,
  filter,
}) {
  const awal = (page - 1) * limit + 1;
  const akhir = Math.min(page * limit, total);
  const punyaSebelumnya = page > 1;
  const punyaBerikutnya = page < totalPages;

  return (
    <Card className="flex flex-col items-center gap-3 rounded-xl border border-border-warm bg-surface px-4 py-3 shadow-none ring-0 md:flex-row md:flex-wrap md:justify-between">
      <p className="text-center text-xs font-medium text-muted-foreground tabular-nums md:text-left">
        Menampilkan {awal}–{akhir} dari {total} produk
      </p>

      <nav
        aria-label="Paginasi produk"
        className="flex flex-wrap items-center justify-center gap-2 md:justify-end"
      >
        {punyaSebelumnya ? (
          <Button
            variant="outline"
            size="icon"
            className={cn(CONTROL, "size-11", OUTLINE_SURFACE)}
            nativeButton={false}
            render={
              <Link
                href={hrefProduk({ ...filter, page: page - 1 })}
                aria-label="Halaman sebelumnya"
                title="Halaman sebelumnya"
              />
            }
          >
            <ChevronLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled
            aria-label="Halaman sebelumnya"
            className={cn(
              CONTROL,
              "size-11 border-border-control bg-surface text-muted-foreground",
            )}
          >
            <ChevronLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        )}

        {Array.from({ length: totalPages }, (_, i) => i + 1).map((nomor) => (
          <Button
            key={nomor}
            variant={nomor === page ? "default" : "outline"}
            className={cn(
              CONTROL,
              "tabular-nums",
              nomor !== page && OUTLINE_SURFACE,
            )}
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

        {punyaBerikutnya ? (
          <Button
            variant="outline"
            size="icon"
            className={cn(CONTROL, "size-11", OUTLINE_SURFACE)}
            nativeButton={false}
            render={
              <Link
                href={hrefProduk({ ...filter, page: page + 1 })}
                aria-label="Halaman berikutnya"
                title="Halaman berikutnya"
              />
            }
          >
            <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled
            aria-label="Halaman berikutnya"
            className={cn(
              CONTROL,
              "size-11 border-border-control bg-surface text-muted-foreground",
            )}
          >
            <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        )}
      </nav>
    </Card>
  );
}
