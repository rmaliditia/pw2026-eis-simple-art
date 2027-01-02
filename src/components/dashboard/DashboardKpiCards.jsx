import { CalendarClock, Clock, ShoppingBag, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatAngka, formatRupiah } from "@/lib/format";

// Persentase hanya ditampilkan bila periode sebelumnya punya data
function Perbandingan({ sekarang, sebelumnya }) {
  if (!sebelumnya) {
    return (
      <p className="text-xs text-muted-foreground">Belum ada data bulan lalu</p>
    );
  }

  const persen = ((sekarang - sebelumnya) / sebelumnya) * 100;

  return (
    <p className="text-xs text-muted-foreground">
      <span
        className={`font-medium ${persen < 0 ? "text-danger" : "text-secondary"}`}
      >
        {persen > 0 ? "+" : ""}
        {persen.toFixed(1)}%
      </span>{" "}
      vs bulan lalu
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

function Titik({ warna, children }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className={`size-2 rounded-full ${warna}`} />
      {children}
    </span>
  );
}

function KartuAngka({ label, Icon, nilai, children }) {
  return (
    <Card className="min-w-0 gap-3 border border-border-warm bg-surface p-4 shadow-none ring-0">
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-sm font-medium text-foreground">{label}</h2>
        <Icon
          size={18}
          strokeWidth={1.75}
          aria-hidden="true"
          className="shrink-0 text-primary"
        />
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-xl font-semibold wrap-break-word text-foreground tabular-nums sm:text-2xl">
          {nilai}
        </p>
        {children}
      </div>
    </Card>
  );
}

export default function DashboardKpiCards({ kartu, tren = [] }) {
  const { pendapatan, produkTerjual, perluDiproses, menungguPembayaran } =
    kartu;

  return (
    <section
      aria-label="Ringkasan angka toko"
      className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4"
    >
      <KartuAngka
        label="Total Pendapatan"
        Icon={TrendingUp}
        nilai={formatRupiah(pendapatan.sekarang)}
      >
        <div className="flex items-end justify-between gap-2">
          <Perbandingan {...pendapatan} />
          <GarisMini tren={tren} />
        </div>
      </KartuAngka>

      <KartuAngka
        label="Pesanan Perlu Diproses"
        Icon={CalendarClock}
        nilai={`${formatAngka(perluDiproses.lunas + perluDiproses.dikemas)} Pesanan`}
      >
        <p className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
          <Titik warna="bg-success-text">
            {formatAngka(perluDiproses.lunas)} Lunas
          </Titik>
          <Titik warna="bg-info-text">
            {formatAngka(perluDiproses.dikemas)} Dikemas
          </Titik>
        </p>
      </KartuAngka>

      <KartuAngka
        label="Produk Terjual"
        Icon={ShoppingBag}
        nilai={`${formatAngka(produkTerjual.sekarang)} Item`}
      >
        <Perbandingan {...produkTerjual} />
      </KartuAngka>

      <KartuAngka
        label="Menunggu Pembayaran"
        Icon={Clock}
        nilai={`${formatAngka(menungguPembayaran.jumlah)} Pesanan`}
      >
        <p className="text-xs text-muted-foreground">
          Total nominal {formatRupiah(menungguPembayaran.nominal)}
        </p>
      </KartuAngka>
    </section>
  );
}
