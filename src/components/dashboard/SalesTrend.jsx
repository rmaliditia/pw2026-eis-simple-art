"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { BarChart3, PieChart } from "lucide-react";

import { Card } from "@/components/ui/card";
import { formatAngka, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

const BULAN_SINGKAT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const DAFTAR_STATUS = [
  {
    key: "MENUNGGU_PEMBAYARAN",
    label: "Menunggu Pembayaran",
    barClass: "bg-warning-text",
    badgeClass: "bg-warning-bg text-warning-text",
  },
  {
    key: "LUNAS",
    label: "Lunas",
    barClass: "bg-success-text",
    badgeClass: "bg-success-bg text-success-text",
  },
  {
    key: "DIKEMAS",
    label: "Dikemas",
    barClass: "bg-info-text",
    badgeClass: "bg-info-bg text-info-text",
  },
  {
    key: "DIKIRIM",
    label: "Dikirim",
    barClass: "bg-shipped-text",
    badgeClass: "bg-shipped-bg text-shipped-text",
  },
  {
    key: "SELESAI",
    label: "Selesai",
    barClass: "bg-secondary",
    badgeClass: "bg-secondary-tint text-secondary",
  },
  {
    key: "DIBATALKAN",
    label: "Dibatalkan",
    barClass: "bg-danger",
    badgeClass: "bg-danger-tint text-danger",
  },
  {
    key: "KADALUARSA",
    label: "Kedaluwarsa",
    barClass: "bg-expired-text",
    badgeClass: "bg-expired-bg text-expired-text",
  },
];

const FOKUS =
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

// Parsing deterministik dari "YYYY-MM-DD" agar bebas mismatch SSR/Client
function formatTanggalPendek(isoTanggal) {
  if (!isoTanggal) return "-";
  const [, bulanStr, hariStr] = isoTanggal.split("-");
  const bulan = BULAN_SINGKAT[Number(bulanStr) - 1] ?? "";
  return `${Number(hariStr)} ${bulan}`;
}

function formatTanggalLengkap(isoTanggal) {
  if (!isoTanggal) return "-";
  const [tahun, bulanStr, hariStr] = isoTanggal.split("-");
  const bulan = BULAN_SINGKAT[Number(bulanStr) - 1] ?? "";
  return `${Number(hariStr)} ${bulan} ${tahun}`;
}

function formatSumbuY(nilai, metrik) {
  if (metrik === "pesanan") return formatAngka(Math.round(nilai));
  if (nilai >= 1_000_000) {
    const juta = nilai / 1_000_000;
    return `${juta % 1 === 0 ? juta.toFixed(0) : juta.toFixed(1).replace(".", ",")} jt`;
  }
  if (nilai >= 1_000) {
    return `${Math.round(nilai / 1_000)} rb`;
  }
  return formatAngka(Math.round(nilai));
}

function buatSkalaAtas(maksMentah, metrik) {
  if (maksMentah <= 0) return 0;
  if (metrik === "pesanan") {
    return Math.max(4, Math.ceil(maksMentah / 4) * 4);
  }
  const pangkat = 10 ** Math.floor(Math.log10(maksMentah));
  const faktor = maksMentah / pangkat;
  const langkah = faktor <= 1.5 ? 1.5 : faktor <= 2 ? 2 : faktor <= 5 ? 5 : 10;
  return Math.ceil((langkah * pangkat) / 1000) * 1000;
}

function buatJalurHalus(titik) {
  return titik.reduce((d, [x, y], i) => {
    if (i === 0) return `M ${x.toFixed(1)} ${y.toFixed(1)}`;
    const [xAwal, yAwal] = titik[i - 1];
    const xTengah = ((xAwal + x) / 2).toFixed(1);
    return `${d} C ${xTengah} ${yAwal.toFixed(1)}, ${xTengah} ${y.toFixed(1)}, ${x.toFixed(1)} ${y.toFixed(1)}`;
  }, "");
}

function GrafikTren({ tren }) {
  const gradientId = useId();
  const [metrik, setMetrik] = useState("pendapatan");
  const [indeksAktif, setIndeksAktif] = useState(null);

  const daftar = Array.isArray(tren) ? tren : [];
  const nilaiPerHari = daftar.map((item) =>
    metrik === "pendapatan" ? item.pendapatan : item.jumlahPesanan,
  );
  const totalPeriode = nilaiPerHari.reduce((acc, n) => acc + n, 0);
  const maksMentah = nilaiPerHari.length > 0 ? Math.max(...nilaiPerHari) : 0;
  const skalaAtas = buatSkalaAtas(maksMentah, metrik);

  const hariTerpilih =
    indeksAktif !== null && daftar[indeksAktif] ? daftar[indeksAktif] : null;

  const lebar = 640;
  const tinggi = 224;
  const padKiri = 54;
  const padKanan = 14;
  const padAtas = 16;
  const padBawah = 30;
  const lebarPlot = lebar - padKiri - padKanan;
  const tinggiPlot = tinggi - padAtas - padBawah;
  const yDasar = padAtas + tinggiPlot;

  const titik = daftar.map((_, i) => {
    const rasioX = daftar.length > 1 ? i / (daftar.length - 1) : 0.5;
    const x = padKiri + rasioX * lebarPlot;
    const y =
      skalaAtas > 0
        ? yDasar - (nilaiPerHari[i] / skalaAtas) * tinggiPlot
        : yDasar;
    return [x, y];
  });

  const jalurGaris = titik.length > 0 ? buatJalurHalus(titik) : "";
  const jalurArea =
    titik.length > 0
      ? `${jalurGaris} L ${titik[titik.length - 1][0].toFixed(1)} ${yDasar} L ${titik[0][0].toFixed(1)} ${yDasar} Z`
      : "";

  const garisGrid = [0, 0.25, 0.5, 0.75, 1].map((rasio) => ({
    y: yDasar - rasio * tinggiPlot,
    label: formatSumbuY(skalaAtas * rasio, metrik),
  }));

  const indeksLabelX =
    daftar.length > 1
      ? Array.from(
          new Set([
            0,
            Math.round((daftar.length - 1) * 0.25),
            Math.round((daftar.length - 1) * 0.5),
            Math.round((daftar.length - 1) * 0.75),
            daftar.length - 1,
          ]),
        )
      : [0];

  const lebarSlot = daftar.length > 0 ? lebarPlot / daftar.length : lebarPlot;

  return (
    <Card className="min-w-0 gap-0 border border-border-warm bg-surface p-0 shadow-none ring-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-warm px-4 py-3">
        <div className="min-w-0">
          <h2
            id="tren-penjualan-judul"
            className="text-base font-semibold text-foreground"
          >
            Tren Penjualan (30 Hari)
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {hariTerpilih ? (
              <span className="font-medium text-foreground tabular-nums">
                {formatTanggalLengkap(hariTerpilih.tanggal)}:{" "}
                {formatRupiah(hariTerpilih.pendapatan)} (
                {formatAngka(hariTerpilih.jumlahPesanan)} pesanan)
              </span>
            ) : (
              <span className="tabular-nums">
                Total 30 hari:{" "}
                <strong className="font-semibold text-foreground">
                  {metrik === "pendapatan"
                    ? formatRupiah(totalPeriode)
                    : `${formatAngka(totalPeriode)} pesanan`}
                </strong>
              </span>
            )}
          </p>
        </div>

        <div
          role="group"
          aria-label="Pilih metrik grafik"
          className="inline-flex shrink-0 rounded-lg border border-border-warm bg-admin p-1"
        >
          {[
            { id: "pendapatan", label: "Pendapatan" },
            { id: "pesanan", label: "Pesanan" },
          ].map((opsi) => {
            const aktif = metrik === opsi.id;
            return (
              <button
                key={opsi.id}
                type="button"
                aria-pressed={aktif}
                onClick={() => setMetrik(opsi.id)}
                className={cn(
                  "min-h-9 rounded-md px-3 text-xs font-medium transition-colors",
                  FOKUS,
                  aktif
                    ? "bg-surface text-primary shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {opsi.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4">
        {maksMentah === 0 ? (
          <div className="flex min-h-52 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border-warm bg-admin/50 px-4 py-8 text-center">
            <BarChart3
              size={36}
              strokeWidth={1.75}
              aria-hidden="true"
              className="text-primary-decorative"
            />
            <p className="text-sm font-semibold text-foreground">
              Belum ada transaksi 30 hari terakhir
            </p>
            <p className="max-w-sm text-xs text-muted-foreground">
              Grafik otomatis terisi saat pesanan berstatus lunas, dikemas,
              dikirim, atau selesai tercatat.
            </p>
          </div>
        ) : (
          <div className="w-full" onMouseLeave={() => setIndeksAktif(null)}>
            <svg
              viewBox={`0 0 ${lebar} ${tinggi}`}
              role="img"
              aria-label={`Grafik ${metrik === "pendapatan" ? "pendapatan" : "jumlah pesanan"} harian selama 30 hari terakhir`}
              className="h-56 w-full overflow-visible select-none"
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="var(--primary)"
                    stopOpacity="0.22"
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--primary)"
                    stopOpacity="0.01"
                  />
                </linearGradient>
              </defs>

              {/* Garis bantu & label sumbu Y */}
              {garisGrid.map((garis, idx) => (
                <g key={idx}>
                  <line
                    x1={padKiri}
                    x2={lebar - padKanan}
                    y1={garis.y}
                    y2={garis.y}
                    stroke="var(--border-warm)"
                    strokeDasharray={idx === 0 ? undefined : "3 3"}
                    strokeWidth="1"
                  />
                  <text
                    x={padKiri - 8}
                    y={garis.y + 4}
                    textAnchor="end"
                    fill="var(--text-muted)"
                    fontSize="11"
                  >
                    {garis.label}
                  </text>
                </g>
              ))}

              {/* Area & garis kurva */}
              <path d={jalurArea} fill={`url(#${gradientId})`} />
              <path
                d={jalurGaris}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Garis & titik highlight saat inspeksi */}
              {indeksAktif !== null && titik[indeksAktif] && (
                <g aria-hidden="true">
                  <line
                    x1={titik[indeksAktif][0]}
                    x2={titik[indeksAktif][0]}
                    y1={padAtas}
                    y2={yDasar}
                    stroke="var(--border-control)"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                  <circle
                    cx={titik[indeksAktif][0]}
                    cy={titik[indeksAktif][1]}
                    r="5"
                    fill="var(--primary)"
                    stroke="var(--surface)"
                    strokeWidth="2"
                  />
                </g>
              )}

              {/* Area interaktif per hari */}
              {daftar.map((item, i) => {
                const [x] = titik[i];
                return (
                  <rect
                    key={item.tanggal}
                    x={x - lebarSlot / 2}
                    y={padAtas}
                    width={Math.max(lebarSlot, 12)}
                    height={tinggiPlot}
                    fill="transparent"
                    tabIndex={0}
                    role="button"
                    aria-label={`${formatTanggalLengkap(item.tanggal)}: ${formatRupiah(item.pendapatan)}, ${formatAngka(item.jumlahPesanan)} pesanan`}
                    onMouseEnter={() => setIndeksAktif(i)}
                    onFocus={() => setIndeksAktif(i)}
                    onBlur={() => setIndeksAktif(null)}
                    onClick={() =>
                      setIndeksAktif((prev) => (prev === i ? null : i))
                    }
                    className="cursor-pointer outline-none"
                  />
                );
              })}

              {/* Label sumbu X */}
              {indeksLabelX.map((idx) => {
                if (!daftar[idx] || !titik[idx]) return null;
                const anchor =
                  idx === 0
                    ? "start"
                    : idx === daftar.length - 1
                      ? "end"
                      : "middle";
                return (
                  <text
                    key={daftar[idx].tanggal}
                    x={titik[idx][0]}
                    y={tinggi - 6}
                    textAnchor={anchor}
                    fill="var(--text-muted)"
                    fontSize="11"
                  >
                    {formatTanggalPendek(daftar[idx].tanggal)}
                  </text>
                );
              })}
            </svg>
            <p className="mt-1 text-xs text-muted-foreground">
              Arahkan kursor atau ketuk grafik untuk melihat rincian harian.
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}

function RingkasanStatus({ statusPesanan }) {
  const peta = statusPesanan ?? {};
  const daftar = DAFTAR_STATUS.map((item) => ({
    ...item,
    jumlah: Number(peta[item.key] ?? 0),
  }));
  const total = daftar.reduce((acc, item) => acc + item.jumlah, 0);

  return (
    <Card className="min-w-0 gap-0 border border-border-warm bg-surface p-0 shadow-none ring-0">
      <div className="flex items-center justify-between gap-2 border-b border-border-warm px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-foreground">
            Status Pesanan (30 Hari)
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
            Total {formatAngka(total)} pesanan masuk
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4 p-4">
        {total === 0 ? (
          <div className="flex min-h-52 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border-warm bg-admin/50 px-4 py-8 text-center">
            <PieChart
              size={36}
              strokeWidth={1.75}
              aria-hidden="true"
              className="text-primary-decorative"
            />
            <p className="text-sm font-semibold text-foreground">
              Belum ada data status
            </p>
            <p className="text-xs text-muted-foreground">
              Distribusi status pesanan 30 hari terakhir akan tampil di sini.
            </p>
          </div>
        ) : (
          <>
            {/* Batang komposisi keseluruhan */}
            <div
              aria-hidden="true"
              className="flex h-2.5 w-full overflow-hidden rounded-full bg-admin"
            >
              {daftar
                .filter((item) => item.jumlah > 0)
                .map((item) => (
                  <div
                    key={item.key}
                    style={{ width: `${(item.jumlah / total) * 100}%` }}
                    className={cn("h-full transition-all", item.barClass)}
                  />
                ))}
            </div>

            {/* Rincian per status */}
            <ul className="flex flex-col gap-1.5">
              {daftar.map((item) => {
                const persen =
                  total > 0 ? Math.round((item.jumlah / total) * 100) : 0;

                const konten = (
                  <>
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-2.5 shrink-0 rounded-full",
                          item.barClass,
                        )}
                      />
                      <span className="truncate text-sm text-foreground">
                        {item.label}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 tabular-nums">
                      <span className="text-xs text-muted-foreground">
                        {persen}%
                      </span>
                      <span
                        className={cn(
                          "inline-flex min-w-7 items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold",
                          item.jumlah > 0
                            ? item.badgeClass
                            : "bg-admin text-muted-foreground",
                        )}
                      >
                        {formatAngka(item.jumlah)}
                      </span>
                    </span>
                  </>
                );

                return (
                  <li key={item.key}>
                    {item.jumlah > 0 ? (
                      <Link
                        href={`/dashboard/pesanan?status=${item.key}`}
                        className={cn(
                          "flex min-h-10 items-center justify-between gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-admin",
                          FOKUS,
                        )}
                      >
                        {konten}
                      </Link>
                    ) : (
                      <div className="flex min-h-10 items-center justify-between gap-2 rounded-lg px-2 py-1.5 opacity-65">
                        {konten}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </Card>
  );
}

export default function SalesTrend({ tren = [], statusPesanan = {} }) {
  return (
    <section
      aria-labelledby="tren-penjualan-judul"
      className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] xl:items-stretch"
    >
      <GrafikTren tren={tren} />
      <RingkasanStatus statusPesanan={statusPesanan} />
    </section>
  );
}
