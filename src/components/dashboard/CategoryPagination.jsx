import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CONTROL, hrefKategori } from "./categoryUtils";

export default function CategoryPagination({
  total,
  page,
  limit,
  totalPages,
  cari,
  status,
  sort,
}) {
  const awal = (page - 1) * limit + 1;
  const akhir = Math.min(page * limit, total);
  const punyaSebelumnya = page > 1;
  const punyaBerikutnya = page < totalPages;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-warm bg-surface px-4 py-3 md:rounded-none md:border-x-0 md:border-t md:border-b-0">
      <p className="text-xs font-medium text-muted-foreground tabular-nums">
        Menampilkan {awal}–{akhir} dari {total} kategori
      </p>

      <nav aria-label="Paginasi kategori" className="flex flex-wrap items-center gap-2">
        {punyaSebelumnya ? (
          <Button
            variant="outline"
            size="icon"
            className={cn(CONTROL, "size-11 border-border-control bg-surface text-foreground hover:bg-admin")}
            nativeButton={false}
            render={
              <Link
                href={hrefKategori({ cari, status, sort, page: page - 1 })}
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
            className={cn(CONTROL, "size-11 border-border-control bg-surface")}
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
              nomor !== page &&
                "border-border-control bg-surface text-foreground hover:bg-admin",
            )}
            nativeButton={false}
            render={
              <Link
                href={hrefKategori({ cari, status, sort, page: nomor })}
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
            className={cn(CONTROL, "size-11 border-border-control bg-surface text-foreground hover:bg-admin")}
            nativeButton={false}
            render={
              <Link
                href={hrefKategori({ cari, status, sort, page: page + 1 })}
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
            className={cn(CONTROL, "size-11 border-border-control bg-surface")}
          >
            <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        )}
      </nav>
    </div>
  );
}