import StatusBadge from "@/components/shared/StatusBadge";
import { Card } from "@/components/ui/card";
import { formatAngka, formatRupiah, formatTanggalWaktu } from "@/lib/format";
import { cn } from "@/lib/utils";
import OrderRowActions from "./OrderRowActions";
import {
  formatMetodePembayaran,
  hitungTotalItemPesanan,
  LIMIT_PESANAN,
} from "./orderUtils";

const HEAD =
  "border-b border-border-warm bg-admin px-3.5 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground";
const CELL =
  "border-b border-border-warm bg-surface px-3.5 py-3 whitespace-nowrap group-last:border-b-0 group-hover:bg-admin";

// Sticky bertahap agar kolom tengah tidak terjepit atau tertutup di tablet/laptop
const STICKY_PESANAN = "xl:sticky xl:left-0 xl:z-10 xl:shadow-sticky";
const STICKY_AKSI =
  "text-right lg:sticky lg:right-0 lg:z-10 lg:shadow-[-6px_0_12px_-6px_color-mix(in_srgb,var(--text-primary)_12%,transparent)]";

export default function OrderTable({
  data,
  page = 1,
  limit = LIMIT_PESANAN,
  ...aksi
}) {
  const nomorAwal = (page - 1) * limit;

  return (
    <Card className="hidden gap-0 overflow-x-auto rounded-xl border border-border-warm bg-surface p-0 shadow-none ring-0 md:block">
      <table className="w-full border-separate border-spacing-0 text-left text-sm">
        <caption className="sr-only">Daftar pesanan toko</caption>
        <thead>
          <tr>
            <th scope="col" className={cn(HEAD, "w-12 text-center")}>
              No
            </th>
            <th scope="col" className={cn(HEAD, STICKY_PESANAN)}>
              Pesanan
            </th>
            <th scope="col" className={HEAD}>
              Pembeli
            </th>
            <th scope="col" className={HEAD}>
              Item
            </th>
            <th scope="col" className={HEAD}>
              Total
            </th>
            <th scope="col" className={HEAD}>
              Status
            </th>
            <th scope="col" className={cn(HEAD, STICKY_AKSI, "w-60 min-w-60")}>
              Aksi
            </th>
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => {
            const nomor = nomorAwal + index + 1;
            const totalItem = hitungTotalItemPesanan(item.detailPesanan);
            const itemPertama = item.detailPesanan?.[0]?.namaProdukSnapshot;
            const sisaProduk = Math.max(
              0,
              (item.detailPesanan?.length ?? 0) - 1,
            );
            const lokasi = [item.kota, item.provinsi]
              .filter(Boolean)
              .join(", ");

            return (
              <tr key={item.id} className="group">
                <td
                  className={cn(
                    CELL,
                    "w-12 text-center text-muted-foreground tabular-nums",
                  )}
                >
                  {formatAngka(nomor)}
                </td>

                <th
                  scope="row"
                  className={cn(
                    CELL,
                    STICKY_PESANAN,
                    "font-medium whitespace-normal",
                  )}
                >
                  <div className="min-w-44">
                    <p className="font-semibold text-foreground tabular-nums">
                      {item.kodePesanan}
                    </p>
                    <p className="mt-0.5 text-xs font-normal whitespace-nowrap text-muted-foreground tabular-nums">
                      {formatTanggalWaktu(item.createdAt)}
                    </p>
                  </div>
                </th>

                <td className={cn(CELL, "whitespace-normal")}>
                  <div className="max-w-52 min-w-40">
                    <p className="truncate font-medium text-foreground">
                      {item.namaPenerima}
                    </p>
                    <p
                      title={lokasi || item.user?.email || undefined}
                      className="mt-0.5 truncate text-xs text-muted-foreground"
                    >
                      {lokasi || item.user?.email || "—"}
                    </p>
                  </div>
                </td>

                <td className={cn(CELL, "whitespace-normal")}>
                  <div className="max-w-48 min-w-36">
                    <p className="font-medium text-foreground tabular-nums">
                      {formatAngka(totalItem)} item
                    </p>
                    {itemPertama && (
                      <p
                        title={
                          sisaProduk > 0
                            ? `${itemPertama} +${sisaProduk} lainnya`
                            : itemPertama
                        }
                        className="mt-0.5 truncate text-xs text-muted-foreground"
                      >
                        {itemPertama}
                        {sisaProduk > 0 ? ` +${sisaProduk}` : ""}
                      </p>
                    )}
                  </div>
                </td>

                <td className={cn(CELL, "min-w-32")}>
                  <p className="font-semibold text-foreground tabular-nums">
                    {formatRupiah(item.totalBayar)}
                  </p>
                  {item.metodePembayaran && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatMetodePembayaran(item.metodePembayaran)}
                    </p>
                  )}
                </td>

                <td className={cn(CELL, "min-w-44")}>
                  <div className="flex flex-col items-start gap-1">
                    <StatusBadge status={item.status} />
                    {item.kurir && item.nomorResi && (
                      <p
                        title={`${item.kurir} · ${item.nomorResi}`}
                        className="max-w-44 truncate text-xs text-muted-foreground tabular-nums"
                      >
                        {item.kurir} · {item.nomorResi}
                      </p>
                    )}
                  </div>
                </td>

                <td className={cn(CELL, STICKY_AKSI, "w-60 min-w-60")}>
                  <OrderRowActions pesanan={item} {...aksi} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
}
