import { CircleCheck, Package, PackageCheck, Truck } from "lucide-react";

import { Card } from "@/components/ui/card";
import { formatAngka } from "@/lib/format";

export default function OrderKpiCards({ summary }) {
  const {
    totalPesanan = 0,
    menungguPembayaran = 0,
    lunas = 0,
    dikemas = 0,
    dikirim = 0,
    selesai = 0,
  } = summary ?? {};

  const kartu = [
    {
      label: "Siap Dikemas",
      nilai: formatAngka(lunas),
      subteks:
        lunas > 0
          ? "Sudah dibayar, perlu dikemas"
          : menungguPembayaran > 0
            ? `${formatAngka(menungguPembayaran)} menunggu pembayaran`
            : "Tidak ada antrean pengemasan",
      Icon: CircleCheck,
      ikonClass: "bg-success-bg text-success-text",
    },
    {
      label: "Siap Dikirim",
      nilai: formatAngka(dikemas),
      subteks:
        dikemas > 0
          ? "Menunggu input kurir & resi"
          : "Belum ada paket siap kirim",
      Icon: Package,
      ikonClass: "bg-info-bg text-info-text",
    },
    {
      label: "Sedang Dikirim",
      nilai: formatAngka(dikirim),
      subteks:
        dikirim > 0
          ? "Dalam perjalanan ke pembeli"
          : "Tidak ada paket di perjalanan",
      Icon: Truck,
      ikonClass: "bg-shipped-bg text-shipped-text",
    },
    {
      label: "Pesanan Selesai",
      nilai: formatAngka(selesai),
      subteks:
        totalPesanan > 0
          ? `Dari ${formatAngka(totalPesanan)} total pesanan`
          : "Belum ada pesanan masuk",
      Icon: PackageCheck,
      ikonClass: "bg-secondary-tint text-secondary",
    },
  ];

  return (
    <section
      aria-label="Ringkasan pesanan"
      className="grid grid-cols-2 gap-3 lg:grid-cols-4"
    >
      {kartu.map(({ label, nilai, subteks, Icon, ikonClass }) => (
        <Card
          key={label}
          className="gap-2 rounded-xl border border-border-warm bg-surface p-4 shadow-none ring-0"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <span
              aria-hidden="true"
              className={`inline-flex size-9 shrink-0 items-center justify-center rounded-lg ${ikonClass}`}
            >
              <Icon size={18} strokeWidth={1.75} />
            </span>
          </div>

          <p className="text-2xl font-semibold text-foreground tabular-nums">
            {nilai}
          </p>

          <p className="text-xs text-muted-foreground">{subteks}</p>
        </Card>
      ))}
    </section>
  );
}