import { AlertTriangle, Eye, Package, PackageX } from "lucide-react";

import { Card } from "@/components/ui/card";
import { formatAngka } from "@/lib/format";
import { BATAS_STOK_MENIPIS } from "./productUtils";

export default function ProductKpiCards({ summary }) {
  const {
    totalProduk = 0,
    produkAktif = 0,
    stokMenipis = 0,
    stokHabis = 0,
  } = summary ?? {};

  const produkNonaktif = Math.max(0, totalProduk - produkAktif);

  const kartu = [
    {
      label: "Total Produk",
      nilai: formatAngka(totalProduk),
      subteks:
        totalProduk > 0
          ? `${formatAngka(produkAktif)} aktif · ${formatAngka(produkNonaktif)} non-aktif`
          : "Belum ada produk terdaftar",
      Icon: Package,
      ikonClass: "bg-admin text-primary",
    },
    {
      label: "Tayang di Toko",
      nilai: formatAngka(produkAktif),
      subteks:
        produkAktif > 0
          ? "Terlihat di katalog pembeli"
          : "Belum ada produk tayang",
      Icon: Eye,
      ikonClass: "bg-secondary-tint text-secondary",
    },
    {
      label: "Stok Menipis",
      nilai: formatAngka(stokMenipis),
      subteks:
        stokMenipis > 0
          ? `Produk aktif tersisa 1–${BATAS_STOK_MENIPIS} pcs`
          : "Semua stok aktif masih aman",
      Icon: AlertTriangle,
      ikonClass: "bg-warning-bg text-warning-text",
    },
    {
      label: "Stok Habis",
      nilai: formatAngka(stokHabis),
      subteks:
        stokHabis > 0
          ? "Perlu isi stok atau buka slot"
          : "Tidak ada produk aktif habis",
      Icon: PackageX,
      ikonClass: "bg-danger-tint text-danger",
    },
  ];

  return (
    <section
      aria-label="Ringkasan produk dan stok"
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
