import { Award, FolderOpen, Package, Tags } from "lucide-react";

import { Card } from "@/components/ui/card";
import { formatAngka } from "@/lib/format";

export default function CategoryKpiCards({ summary }) {
  const {
    totalKategori = 0,
    totalProduk = 0,
    kategoriTerisi = 0,
    kategoriKosong = 0,
    kategoriTerbanyak = null,
  } = summary ?? {};

  const kartu = [
    {
      label: "Total Kategori",
      nilai: formatAngka(totalKategori),
      subteks:
        totalKategori > 0
          ? "Aktif di navigasi katalog"
          : "Belum ada kategori dibuat",
      Icon: Tags,
      ikonClass: "bg-admin text-primary",
      adalahAngka: true,
    },
    {
      label: "Total Produk",
      nilai: formatAngka(totalProduk),
      subteks:
        totalProduk > 0
          ? `Tersebar di ${formatAngka(kategoriTerisi)} kategori`
          : "Belum ada produk terdaftar",
      Icon: Package,
      ikonClass: "bg-secondary-tint text-secondary",
      adalahAngka: true,
    },
    {
      label: "Kategori Terbanyak",
      nilai: kategoriTerbanyak ? kategoriTerbanyak.nama : "—",
      subteks: kategoriTerbanyak
        ? `${formatAngka(kategoriTerbanyak.jumlahProduk)} produk terdaftar`
        : "Belum ada produk",
      Icon: Award,
      ikonClass: "bg-warning-bg text-warning-text",
      adalahAngka: false,
    },
    {
      label: "Kategori Kosong",
      nilai: formatAngka(kategoriKosong),
      subteks:
        kategoriKosong > 0
          ? "Siap diisi atau aman dihapus"
          : "Semua kategori terisi",
      Icon: FolderOpen,
      ikonClass: "bg-admin text-muted-foreground",
      adalahAngka: true,
    },
  ];

  return (
    <section
      aria-label="Ringkasan kategori"
      className="grid grid-cols-2 gap-3 lg:grid-cols-4"
    >
      {kartu.map(({ label, nilai, subteks, Icon, ikonClass, adalahAngka }) => (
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

          <p
            title={!adalahAngka && kategoriTerbanyak ? nilai : undefined}
            className={
              adalahAngka
                ? "text-2xl font-semibold text-foreground tabular-nums"
                : "truncate text-lg font-semibold text-foreground sm:text-xl"
            }
          >
            {nilai}
          </p>

          <p className="text-xs text-muted-foreground">{subteks}</p>
        </Card>
      ))}
    </section>
  );
}
