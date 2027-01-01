import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import { bisaNextImage, isAlatBahan } from "./productUtils";

export function FotoProduk({ url, nama }) {
  const className =
    "size-11 shrink-0 rounded-lg border border-border-warm object-cover";
  if (bisaNextImage(url)) {
    return (
      <Image
        src={url}
        alt={`Foto ${nama}`}
        width={44}
        height={44}
        className={className}
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={`Foto ${nama}`}
      width={44}
      height={44}
      className={className}
    />
  );
}

export function ProductBadges({ produk }) {
  const alatBahan = isAlatBahan(produk.kategori);
  const hariPo =
    Number.isInteger(produk.estimasiHariPo) && produk.estimasiHariPo > 0
      ? produk.estimasiHariPo
      : null;

  const jumlahVarian = Array.isArray(produk.pilihanWarna)
    ? produk.pilihanWarna.length
    : 0;
  const jumlahGaleri = Array.isArray(produk.galeriUrl)
    ? produk.galeriUrl.length
    : 0;
  const totalFoto = (produk.gambarUrl ? 1 : 0) + jumlahGaleri;

  const meta = [];
  if (jumlahVarian > 0) {
    meta.push(`${jumlahVarian} ${alatBahan ? "varian" : "warna"}`);
  }
  if (jumlahGaleri > 0) {
    meta.push(`${totalFoto} foto`);
  }

  const adaBadge =
    alatBahan ||
    Boolean(produk.isHandmade) ||
    Boolean(produk.bisaCustom) ||
    hariPo !== null;

  if (!adaBadge && meta.length === 0) {
    return null;
  }

  return (
    <span className="mt-0.5 flex flex-col gap-1">
      {adaBadge && (
        <span className="flex flex-wrap gap-1">
          {alatBahan ? (
            <Badge
              variant="outline"
              className="border-border-control text-muted-foreground"
            >
              Alat &amp; Bahan
            </Badge>
          ) : (
            <>
              {produk.isHandmade && (
                <Badge
                  variant="outline"
                  className="border-transparent bg-secondary-tint text-secondary"
                >
                  Handmade
                </Badge>
              )}
              {produk.bisaCustom && (
                <Badge
                  variant="outline"
                  className="border-border-control text-muted-foreground"
                >
                  Custom
                </Badge>
              )}
            </>
          )}
          {hariPo !== null && (
            <Badge
              variant="outline"
              className="border-transparent bg-warning-bg text-warning-text tabular-nums"
            >
              PO {hariPo} hari
            </Badge>
          )}
        </span>
      )}

      {meta.length > 0 && (
        <span className="text-xs text-muted-foreground tabular-nums">
          {meta.join(" · ")}
        </span>
      )}
    </span>
  );
}
