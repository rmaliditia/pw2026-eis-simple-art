import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import { bisaNextImage, isAlatBahan } from "./productUtils";

export function FotoProduk({ url, nama }) {
  const className = "size-11 shrink-0 rounded-lg border border-border-warm object-cover";
  if (bisaNextImage(url)) {
    return <Image src={url} alt={`Foto ${nama}`} width={44} height={44} className={className} />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={`Foto ${nama}`} width={44} height={44} className={className} />;
}

export function ProductBadges({ produk }) {
  if (isAlatBahan(produk.kategori)) {
    return <Badge variant="outline" className="text-muted-foreground">Alat &amp; Bahan</Badge>;
  }
  return (
    <span className="flex flex-wrap gap-1">
      {produk.isHandmade && (
        <Badge variant="outline" className="border-transparent bg-secondary-tint text-secondary">Handmade</Badge>
      )}
      {produk.bisaCustom && <Badge variant="outline" className="text-muted-foreground">Custom</Badge>}
    </span>
  );
}