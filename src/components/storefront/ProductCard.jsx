// src/components/storefront/ProductCard.jsx
import Link from "next/link";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

function isNextImageSupported(url) {
  if (!url || typeof url !== "string") return false;
  if (url.startsWith("/")) return true;

  try {
    const { protocol, hostname, pathname } = new URL(url);
    if (protocol !== "https:") return false;
    if (
      hostname.endsWith(".supabase.co") &&
      pathname.startsWith("/storage/v1/object/public/")
    ) {
      return true;
    }
    return (
      hostname === "placehold.co" || hostname === "lh3.googleusercontent.com"
    );
  } catch {
    return false;
  }
}

function buildProductBadges(produk) {
  const isAlatBahan = produk.kategori?.slug === "alat-dan-bahan";
  const canCustom = Boolean(
    produk.bisaCustom && produk.isHandmade && !isAlatBahan,
  );
  const stok = Number(produk.stok ?? 0);
  const estimasiHariPo = Number(produk.estimasiHariPo ?? 0);

  const badges = [];
  if (canCustom) {
    badges.push({ label: "Bisa Custom", tone: "secondary" });
  }
  if (stok >= 1 && stok <= 3) {
    badges.push({ label: `Sisa ${stok}`, tone: "warning" });
  }
  if (estimasiHariPo > 0) {
    badges.push({ label: `PO ${estimasiHariPo} hari`, tone: "warning" });
  }

  return badges.slice(0, 2);
}

export default function ProductCard({
  produk,
  variant = "grid",
  preload = false,
  className,
}) {
  if (!produk) return null;

  const isList = variant === "list";
  const isOutOfStock = Number(produk.stok ?? 0) <= 0;
  const badges = buildProductBadges(produk);
  const hasImage = Boolean(produk.gambarUrl);
  const useNextImage = isNextImageSupported(produk.gambarUrl);
  const altText = `Foto produk ${produk.nama}`;
  const imageSizes = isList
    ? "88px"
    : "(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw";

  return (
    <Link
      href={`/produk/${produk.slug}`}
      className={cn(
        "group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-storefront",
        className,
      )}
    >
      <Card
        className={cn(
          "h-full gap-0 rounded-xl border border-border-warm bg-surface py-0 ring-0 ring-transparent transition-colors [--card-spacing:0px] hover:border-border-control",
          isList ? "flex-row items-center gap-3 p-3" : "flex-col",
        )}
      >
        <div
          className={cn(
            "relative shrink-0 overflow-hidden bg-storefront",
            isList ? "size-22 rounded-lg" : "aspect-square w-full",
          )}
        >
          {hasImage ? (
            useNextImage ? (
              <Image
                src={produk.gambarUrl}
                alt={altText}
                fill
                sizes={imageSizes}
                preload={preload}
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={produk.gambarUrl}
                alt={altText}
                loading={preload ? "eager" : "lazy"}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            )
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <ImageOff
                className="size-6"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="sr-only">Foto produk belum tersedia</span>
            </div>
          )}

          {isOutOfStock && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-foreground/25"
              />
              <Badge
                variant="outline"
                className={cn(
                  "absolute border-transparent bg-danger-tint font-semibold text-danger",
                  isList
                    ? "top-1.5 left-1.5 h-auto px-1.5 py-0.5 text-[10px] leading-tight"
                    : "top-2.5 left-2.5 px-2 py-0.5 text-xs",
                )}
              >
                Stok Habis
              </Badge>
            </>
          )}
        </div>

        <div
          className={cn(
            "flex min-w-0 flex-1 flex-col",
            isList ? "justify-center gap-1" : "gap-1.5 p-3 sm:p-3.5",
          )}
        >
          {produk.kategori?.nama && (
            <p className="truncate text-xs text-muted-foreground">
              {produk.kategori.nama}
            </p>
          )}

          <h3 className="line-clamp-2 text-sm leading-snug font-medium text-foreground transition-colors group-hover:text-primary">
            {produk.nama}
          </h3>

          <p className="text-sm font-semibold tabular-nums text-foreground">
            {formatRupiah(produk.harga)}
          </p>

          {badges.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {badges.map((badge) => (
                <Badge
                  key={badge.label}
                  variant="outline"
                  className={cn(
                    "border-transparent px-2 py-0.5 text-xs font-medium",
                    badge.tone === "secondary"
                      ? "bg-secondary-tint text-secondary"
                      : "bg-warning-bg text-warning-text",
                  )}
                >
                  {badge.label}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </Card>
    </Link>
  );
}
