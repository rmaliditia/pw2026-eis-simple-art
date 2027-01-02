import { Receipt, ShoppingBag, TrendingUp, Users } from "lucide-react";

import { Card } from "@/components/ui/card";
import { formatAngka, formatRupiah } from "@/lib/format";

// Persentase hanya ditampilkan bila periode sebelumnya punya data
function Perbandingan({ sekarang, sebelumnya, fallback = "Belum ada data 30 hari lalu" }) {
  if (!sebelumnya) {
    return <p className="text-xs text-muted-foreground">{fallback}</p>;
  }

  const persen = ((sekarang - sebelumnya) / sebelumnya) * 100;

  return (
    <p className="text-xs text-muted-foreground tabular-nums">
      <span
        className={`font-medium ${persen < 0 ? "text-danger" : "text-secondary"}`}
      >
        {persen > 0 ? "+" : ""}
        {persen.toFixed(1)}%
      </span>{" "}
      vs 30 hari lalu
    </p>
  );
}

// Garis kecil: pendapatan 30 hari diringkas per 5 hari
function GarisMini({ tren = [] }) {
  if (!Array.isArray(tren) || tren.length === 0) return null;

  const nilai = Array.from({ length: 6 }, (_, i) =>
    tren
      .slice(i * 5, i * 5 + 5)
      .reduce((total, hari) => total + hari.pendapatan, 0),
  );
  const maks = Math.max(...nilai);
  if (maks === 0) return null;

  const titik = nilai.map((n, i) => [i * 12 + 2, 22 - (n / maks) * 20]);
  const jalur = titik.reduce((d, [x, y], i) => {
    if (i === 0) return `M ${x} ${y}`;
    const [xAwal, yAwal] = titik[i - 1];
    return `${d} C ${xAwal + 6} ${yAwal}, ${x - 6} ${y}, ${x} ${y}`;
  }, "");

  return (
    <svg
      viewBox="0 0 64 24"
      aria-hidden="true"
      className="hidden h-6 w-16 shrink-0 text-primary sm:block"
    >
      <path
        d={jalur}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function KartuKpi({ label, Icon, ikonClass, nilai, children }) {
  return (
    <Card className="min-w-0 gap-2 rounded-xl border border-border-warm bg-surface p-4 shadow-none ring-0">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <span
          aria-hidden="true"
          className={`inline-flex size-9 shrink-0 items-center justify-center rounded-lg ${ikonClass}`}
        >
          <Icon size={18} strokeWidth={1.75} />
        </span>
      </div>

      <p className="text-xl font-semibold wrap-break-word text-foreground tabular-nums sm:text-2xl">
        {nilai}
      </p>

      {children}
    </Card>
  );
}

export default function DashboardKpiCards({ kartu, tren = [] }) {
  const {
    pendapatan = { sekarang: 0, sebelumnya: 0 },
    produkTerjual = { sekarang: 0, sebelumnya: 0 },
    rataRataPesanan = {
      sekarang: 0,
      sebelumnya: 0,
      jumlahPesananSekarang: 0,
    },
    pelanggan = { total: 0, baru30Hari: 0, sudahBertransaksi: 0 },
  } = kartu ?? {};

  const fallbackAov =
    rataRataPesanan.jumlahPesananSekarang > 0
      ? `Dari ${formatAngka(rataRataPesanan.jumlahPesananSekarang)} pesanan dibayar`
      : "Belum ada transaksi 30 hari terakhir";

  const subteksPelanggan =
    pelanggan.total > 0
      ? pelanggan.baru30Hari > 0
        ? `${formatAngka(pelanggan.sudahBertransaksi)} sudah belanja · +${formatAngka(pelanggan.baru30Hari)} baru`
        : `${formatAngka(pelanggan.sudahBertransaksi)} sudah bertransaksi`
      : "Belum ada pembeli terdaftar";

  return (
    <section
      aria-label="Ringkasan performa toko"
      className="grid grid-cols-2 gap-3 lg:grid-cols-4"
    >
      <KartuKpi
        label="Pendapatan (30 Hari)"
        Icon={TrendingUp}
        ikonClass="bg-admin text-primary"
        nilai={formatRupiah(pendapatan.sekarang)}
      >
        <div className="flex items-end justify-between gap-2">
          <Perbandingan {...pendapatan} />
          <GarisMini tren={tren} />
        </div>
      </KartuKpi>

      <KartuKpi
        label="Produk Terjual (30 Hari)"
        Icon={ShoppingBag}
        ikonClass="bg-secondary-tint text-secondary"
        nilai={`${formatAngka(produkTerjual.sekarang)} Item`}
      >
        <Perbandingan {...produkTerjual} />
      </KartuKpi>

      <KartuKpi
        label="Rata-rata Pesanan"
        Icon={Receipt}
        ikonClass="bg-info-bg text-info-text"
        nilai={formatRupiah(rataRataPesanan.sekarang)}
      >
        <Perbandingan
          sekarang={rataRataPesanan.sekarang}
          sebelumnya={rataRataPesanan.sebelumnya}
          fallback={fallbackAov}
        />
      </KartuKpi>

      <KartuKpi
        label="Total Pelanggan"
        Icon={Users}
        ikonClass="bg-shipped-bg text-shipped-text"
        nilai={formatAngka(pelanggan.total)}
      >
        <p className="text-xs text-muted-foreground tabular-nums">
          {subteksPelanggan}
        </p>
      </KartuKpi>
    </section>
  );
}