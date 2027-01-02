import { CircleX, Eye, Package, PackageCheck, Truck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CONTROL } from "./orderUtils";

const STATUS_BERAKSI = new Set([
  "MENUNGGU_PEMBAYARAN",
  "LUNAS",
  "DIKEMAS",
  "DIKIRIM",
]);

const DETAIL_BTN =
  "gap-1.5 border-border-control bg-surface px-3 text-foreground hover:bg-admin hover:text-foreground md:w-24 md:justify-center md:px-2.5";

const ACTION_BTN = "gap-1.5 px-3 md:w-28 md:justify-center md:px-2.5";

export default function OrderRowActions({
  pesanan,
  onDetail,
  onKemas,
  onKirim,
  onSelesai,
  onBatalkan,
}) {
  const kode = pesanan?.kodePesanan ?? "";
  const status = pesanan?.status;
  const punyaAksiKedua = STATUS_BERAKSI.has(status);

  return (
    <div className="flex items-center justify-end gap-2">
      <Button
        type="button"
        variant="outline"
        className={cn(CONTROL, DETAIL_BTN)}
        onClick={() => onDetail?.(pesanan)}
        title={`Lihat detail pesanan ${kode}`}
        aria-label={`Lihat detail pesanan ${kode}`}
      >
        <Eye
          size={16}
          strokeWidth={1.75}
          aria-hidden="true"
          className="shrink-0"
        />
        <span>Detail</span>
      </Button>

      {status === "LUNAS" && (
        <Button
          type="button"
          className={cn(CONTROL, ACTION_BTN)}
          onClick={() => onKemas?.(pesanan)}
          title={`Tandai pesanan ${kode} dikemas`}
          aria-label={`Tandai pesanan ${kode} dikemas`}
        >
          <Package
            size={16}
            strokeWidth={1.75}
            aria-hidden="true"
            className="shrink-0"
          />
          <span>Kemas</span>
        </Button>
      )}

      {status === "DIKEMAS" && (
        <Button
          type="button"
          className={cn(CONTROL, ACTION_BTN)}
          onClick={() => onKirim?.(pesanan)}
          title={`Kirim dan isi resi pesanan ${kode}`}
          aria-label={`Kirim dan isi resi pesanan ${kode}`}
        >
          <Truck
            size={16}
            strokeWidth={1.75}
            aria-hidden="true"
            className="shrink-0"
          />
          <span>Kirim</span>
        </Button>
      )}

      {status === "DIKIRIM" && (
        <Button
          type="button"
          variant="secondary"
          className={cn(CONTROL, ACTION_BTN)}
          onClick={() => onSelesai?.(pesanan)}
          title={`Tandai pesanan ${kode} selesai`}
          aria-label={`Tandai pesanan ${kode} selesai`}
        >
          <PackageCheck
            size={16}
            strokeWidth={1.75}
            aria-hidden="true"
            className="shrink-0"
          />
          <span>Selesai</span>
        </Button>
      )}

      {status === "MENUNGGU_PEMBAYARAN" && (
        <Button
          type="button"
          variant="outline"
          className={cn(
            CONTROL,
            ACTION_BTN,
            "border-danger bg-surface text-danger hover:bg-danger-tint hover:text-danger",
          )}
          onClick={() => onBatalkan?.(pesanan)}
          title={`Batalkan pesanan ${kode}`}
          aria-label={`Batalkan pesanan ${kode}`}
        >
          <CircleX
            size={16}
            strokeWidth={1.75}
            aria-hidden="true"
            className="shrink-0"
          />
          <span>Batalkan</span>
        </Button>
      )}

      {!punyaAksiKedua && (
        <span
          aria-hidden="true"
          className="hidden shrink-0 md:inline-block md:w-28"
        />
      )}
    </div>
  );
}
