import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatAngka } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  CONTROL,
  DEFAULT_SORT,
  DEFAULT_STATUS_FILTER,
  hrefKategori,
} from "./categoryUtils";

function daftarHalaman(page, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const kandidat = [1, page - 1, page, page + 1, totalPages]
    .filter((nomor) => nomor >= 1 && nomor <= totalPages)
    .filter((nomor, index, arr) => arr.indexOf(nomor) === index)
    .sort((a, b) => a - b);

  const hasil = [];
  for (let i = 0; i < kandidat.length; i += 1) {
    const nomor = kandidat[i];
    if (i > 0 && nomor - kandidat[i - 1] > 1) {
      hasil.push(`elipsis-${kandidat[i - 1]}`);
    }
    hasil.push(nomor);
  }
  return hasil;
}

export default function CategoryPagination({
  total,
  page,
  limit,
  totalPages,
  cari = "",
  status = DEFAULT_STATUS_FILTER,
  sort = DEFAULT_SORT,
}) {
  const awal = total === 0 ? 0 : (page - 1) * limit + 1;
  const akhir = Math.min(page * limit, total);
  const punyaSebelumnya = page > 1;
  const punyaBerikutnya = page < totalPages;
  const items = daftarHalaman(page, totalPages);

  return (
    <Card className="flex-col items-center justify-between gap-3 rounded-xl border border-border-warm bg-surface px-4 py-3 text-center shadow-none ring-0 md:flex-row md:text-left">
      <p className="text-xs font-medium text-muted-foreground tabular-nums">
        Menampilkan {formatAngka(awal)}–{formatAngka(akhir)} dari{" "}
        {formatAngka(total)} kategori
      </p>

      <nav
        aria-label="Paginasi kategori"
        className="flex flex-wrap items-center justify-center gap-2"
      >
        {punyaSebelumnya ? (
          <Button
            variant="outline"
            size="icon"
            className={cn(
              CONTROL,
              "size-11 border-border-control bg-surface text-foreground hover:bg-admin hover:text-foreground",
            )}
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
            className={cn(
              CONTROL,
              "size-11 border-border-control bg-surface text-muted-foreground",
            )}
          >
            <ChevronLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        )}

        {items.map((item) => {
          if (typeof item === "string") {
            return (
              <span
                key={item}
                aria-hidden="true"
                className="inline-flex size-11 items-center justify-center text-sm text-muted-foreground select-none"
              >
                …
              </span>
            );
          }

          const aktif = item === page;
          return (
            <Button
              key={item}
              variant={aktif ? "default" : "outline"}
              className={cn(
                CONTROL,
                "px-3 tabular-nums",
                !aktif &&
                  "border-border-control bg-surface text-foreground hover:bg-admin hover:text-foreground",
              )}
              nativeButton={false}
              render={
                <Link
                  href={hrefKategori({ cari, status, sort, page: item })}
                  aria-current={aktif ? "page" : undefined}
                  aria-label={`Halaman ${item}`}
                />
              }
            >
              {formatAngka(item)}
            </Button>
          );
        })}

        {punyaBerikutnya ? (
          <Button
            variant="outline"
            size="icon"
            className={cn(
              CONTROL,
              "size-11 border-border-control bg-surface text-foreground hover:bg-admin hover:text-foreground",
            )}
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
