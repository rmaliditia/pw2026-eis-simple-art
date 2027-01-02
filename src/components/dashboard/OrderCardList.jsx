import StatusBadge from "@/components/shared/StatusBadge";
import { Card } from "@/components/ui/card";
import { formatAngka, formatRupiah, formatTanggalWaktu } from "@/lib/format";
import OrderRowActions from "./OrderRowActions";
import { formatMetodePembayaran, hitungTotalItemPesanan } from "./orderUtils";

export default function OrderCardList({ data, ...aksi }) {
  return (
    <ul className="grid grid-cols-1 gap-3 md:hidden">
      {data.map((item) => {
        const totalItem = hitungTotalItemPesanan(item.detailPesanan);
        const itemPertama = item.detailPesanan?.[0]?.namaProdukSnapshot;
        const sisaProduk = Math.max(0, (item.detailPesanan?.length ?? 0) - 1);
        const lokasi = [item.kota, item.provinsi].filter(Boolean).join(", ");
        const punyaResi = Boolean(item.kurir && item.nomorResi);

        return (
          <li key={item.id}>
            <Card className="gap-3 rounded-xl border border-border-warm bg-surface p-4 shadow-none ring-0">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <h3 className="text-base leading-snug font-semibold break-words text-foreground tabular-nums">
                    {item.kodePesanan}
                  </h3>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {formatTanggalWaktu(item.createdAt)}
                  </p>
                </div>

                <StatusBadge status={item.status} className="shrink-0" />
              </div>

              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">Pembeli</dt>
                  <dd className="truncate font-medium text-foreground">
                    {item.namaPenerima}
                  </dd>
                  {(lokasi || item.user?.email) && (
                    <dd className="truncate text-xs text-muted-foreground">
                      {lokasi || item.user?.email}
                    </dd>
                  )}
                </div>

                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">Total</dt>
                  <dd className="font-semibold text-foreground tabular-nums">
                    {formatRupiah(item.totalBayar)}
                  </dd>
                  {item.metodePembayaran && (
                    <dd className="truncate text-xs text-muted-foreground">
                      {formatMetodePembayaran(item.metodePembayaran)}
                    </dd>
                  )}
                </div>

                <div className={punyaResi ? "min-w-0" : "col-span-2 min-w-0"}>
                  <dt className="text-xs text-muted-foreground">Item</dt>
                  <dd className="font-medium text-foreground tabular-nums">
                    {formatAngka(totalItem)} item
                  </dd>
                  {itemPertama && (
                    <dd className="truncate text-xs text-muted-foreground">
                      {itemPertama}
                      {sisaProduk > 0 ? ` +${sisaProduk} lainnya` : ""}
                    </dd>
                  )}
                </div>

                {punyaResi && (
                  <div className="min-w-0">
                    <dt className="text-xs text-muted-foreground">
                      Pengiriman
                    </dt>
                    <dd className="truncate font-medium text-foreground">
                      {item.kurir}
                    </dd>
                    <dd className="truncate text-xs text-muted-foreground tabular-nums">
                      {item.nomorResi}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="border-t border-border-warm pt-3 [&>div]:flex-wrap">
                <OrderRowActions pesanan={item} {...aksi} />
              </div>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
