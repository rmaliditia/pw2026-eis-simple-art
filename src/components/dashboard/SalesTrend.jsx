"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { BarChart3, PieChart } from "lucide-react";

import {
  STATUS_PESANAN_CONFIG,
  STATUS_PESANAN_ORDER,
} from "@/components/shared/StatusBadge";
import { Card } from "@/components/ui/card";
import { formatAngka, formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { hrefPesanan } from "./orderUtils";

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

// Warna batang komposisi mengikuti token warna di StatusBadge.jsx
const BAR_STATUS_CLASS = {
  MENUNGGU_PEMBAYARAN: "bg-warning-text",
  LUNAS: "bg-success-text",
  DIKEMAS: "bg-info-text",
  DIKIRIM: "bg-shipped-text",
  SELESAI: "bg-secondary",
  DIBATALKAN: "bg-danger",
  KADALUARSA: "bg-expired-text",
};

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

function pilihIndeksLabelX(panjang, lebarPlot) {
  if (panjang <= 0) return [];
  if (panjang === 1) return [0];

  const maksLabel = Math.max(2, Math.min(7, Math.floor(lebarPlot / 72) + 1));
  if (panjang <= maksLabel) {
    return Array.from({ length: panjang }, (_, i) => i);
  }

  const jumlahSegmen = maksLabel - 1;
  return Array.from(
    new Set(
      Array.from({ length: maksLabel }, (_, i) =>
        Math.round((i / jumlahSegmen) * (panjang - 1)),
      ),
    ),
  );
}

function GrafikTren({ tren }) {
  const gradientId = useId();
  const containerRef = useRef(null);
  const [rentang, setRentang] = useState(30);
  const [metrik, setMetrik] = useState("pendapatan");
  const [indeksAktif, setIndeksAktif] = useState(null);
  const [ukuran, setUkuran] = useState({ width: 640, height: 240 });

  const semuaHari = Array.isArray(tren) ? tren : [];
  const daftar = rentang === 7 ? semuaHari.slice(-7) : semuaHari;

  const nilaiPerHari = daftar.map((item) =>
    metrik === "pendapatan" ? item.pendapatan : item.jumlahPesanan,
  );
  const totalPeriode = nilaiPerHari.reduce((acc, n) => acc + n, 0);
  const totalPesananPeriode = daftar.reduce(
    (acc, item) => acc + item.jumlahPesanan,
    0,
  );
  const maksMentah = nilaiPerHari.length > 0 ? Math.max(...nilaiPerHari) : 0;
  const adaData = maksMentah > 0;
  const skalaAtas = buatSkalaAtas(maksMentah, metrik);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const width = Math.round(entry.contentRect.width);
      const height = Math.round(entry.contentRect.height);
      if (width > 0 && height > 0) {
        setUkuran((prev) =>
          prev.width === width && prev.height === height
            ? prev
            : { width, height },
        );
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, [adaData]);

  const hariTerpilih =
    indeksAktif !== null && daftar[indeksAktif] ? daftar[indeksAktif] : null;

  const lebar = Math.max(ukuran.width, 240);
  const tinggi = Math.max(ukuran.height, 180);

  const rasioGrid = [0, 0.25, 0.5, 0.75, 1];
  const labelGrid = rasioGrid.map((rasio) =>
    formatSumbuY(skalaAtas * rasio, metrik),
  );
  const maksKarakterY = Math.max(...labelGrid.map((teks) => teks.length), 1);

  const padKiri = Math.min(64, Math.max(28, Math.ceil(maksKarakterY * 6.8) + 12));
  const padKanan = 10;
  const padAtas = 12;
  const padBawah = 24;
  const lebarPlot = Math.max(lebar - padKiri - padKanan, 1);
  const tinggiPlot = Math.max(tinggi - padAtas - padBawah, 1);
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
      ? `${jalurGaris} L ${titik[titik.length - 1][0].toFixed(1)} ${yDasar.toFixed(1)} L ${titik[0][0].toFixed(1)} ${yDasar.toFixed(1)} Z`
      : "";

  const garisGrid = rasioGrid.map((rasio, idx) => ({
    y: yDasar - rasio * tinggiPlot,
    label: labelGrid[idx],
  }));

  const indeksLabelX = pilihIndeksLabelX(daftar.length, lebarPlot);

  // Koordinat tooltip berbasis piksel aktual wadah agar tidak terpotong tepi kartu
  const titikAktif =
    indeksAktif !== null && titik[indeksAktif] ? titik[indeksAktif] : null;
  const tampilDiBawah = titikAktif ? titikAktif[1] < 78 : false;

  let tooltipStyle = null;
  let tooltipAlignClass = "-translate-x-1/2";
  if (titikAktif) {
    const [tx, ty] = titikAktif;
    let left = tx;
    if (tx < 96) {
      left = Math.max(4, tx - 12);
      tooltipAlignClass = "translate-x-0";
    } else if (tx > lebar - 96) {
      left = Math.min(lebar - 4, tx + 12);
      tooltipAlignClass = "-translate-x-full";
    }

    tooltipStyle = {
      left: `${left}px`,
      top: `${tampilDiBawah ? ty + 12 : ty - 12}px`,
    };
  }

  return (
    <Card className="flex h-full min-w-0 flex-col gap-0 rounded-xl border border-border-warm bg-surface p-0 shadow-none ring-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-warm px-4 py-3">
        <div className="min-w-0">
          <h2
            id="tren-penjualan-judul"
            className="text-base font-semibold text-foreground"
          >
            Tren Penjualan ({rentang} Hari)
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
            Total {rentang} hari:{" "}
            <strong className="font-semibold text-foreground">
              {metrik === "pendapatan"
                ? formatRupiah(totalPeriode)
                : `${formatAngka(totalPeriode)} pesanan`}
            </strong>
            {metrik === "pendapatan" && totalPesananPeriode > 0
              ? ` · ${formatAngka(totalPesananPeriode)} pesanan`
              : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Pilih rentang hari grafik"
            className="inline-flex shrink-0 rounded-lg border border-border-warm bg-admin p-1"
          >
            {[
              { hari: 7, label: "7 Hari" },
              { hari: 30, label: "30 Hari" },
            ].map((opsi) => {
              const aktif = rentang === opsi.hari;
              return (
                <button
                  key={opsi.hari}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => {
                    setRentang(opsi.hari);
                    setIndeksAktif(null);
                  }}
                  className={cn(
                    "min-h-11 rounded-md px-3 text-xs font-medium transition-colors sm:min-h-9",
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
                  onClick={() => {
                    setMetrik(opsi.id);
                    setIndeksAktif(null);
                  }}
                  className={cn(
                    "min-h-11 rounded-md px-3 text-xs font-medium transition-colors sm:min-h-9",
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
      </div>

      <div className="flex flex-1 flex-col px-3 pt-3 pb-3 sm:px-4 sm:pt-4 sm:pb-3.5">
        {!adaData ? (
          <div className="flex min-h-56 flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border-warm bg-admin/50 px-4 py-8 text-center">
            <BarChart3
              size={36}
              strokeWidth={1.75}
              aria-hidden="true"
              className="text-primary-decorative"
            />
            <p className="text-sm font-semibold text-foreground">
              Belum ada transaksi {rentang} hari terakhir
            </p>
            <p className="max-w-sm text-xs text-muted-foreground">
              Grafik otomatis terisi saat pesanan berstatus lunas, dikemas,
              dikirim, atau selesai tercatat.
            </p>
          </div>
        ) : (
          <div
            className="flex flex-1 flex-col gap-1.5"
            onMouseLeave={() => setIndeksAktif(null)}
          >
            <div
              ref={containerRef}
              className="relative min-h-56 w-full flex-1 sm:min-h-64"
            >
              {hariTerpilih && tooltipStyle && (
                <div
                  role="status"
                  aria-live="polite"
                  style={tooltipStyle}
                  className={cn(
                    "pointer-events-none absolute z-20 rounded-lg border border-border-warm bg-surface px-3 py-2 shadow-sheet",
                    tampilDiBawah ? "translate-y-0" : "-translate-y-full",
                    tooltipAlignClass,
                  )}
                >
                  <p className="text-[11px] font-medium whitespace-nowrap text-muted-foreground">
                    {formatTanggalLengkap(hariTerpilih.tanggal)}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold whitespace-nowrap text-foreground tabular-nums">
                    {formatRupiah(hariTerpilih.pendapatan)}
                  </p>
                  <p className="text-[11px] whitespace-nowrap text-muted-foreground tabular-nums">
                    {formatAngka(hariTerpilih.jumlahPesanan)} pesanan dibayar
                  </p>
                </div>
              )}

              <svg
                viewBox={`0 0 ${lebar} ${tinggi}`}
                role="img"
                aria-label={`Grafik ${metrik === "pendapatan" ? "pendapatan" : "jumlah pesanan"} harian selama ${rentang} hari terakhir`}
                className="absolute inset-0 size-full overflow-visible select-none"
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

                {/* Titik penanda hari yang memiliki transaksi agar data jarang tetap jelas */}
                {titik.map(([x, y], i) => {
                  if (nilaiPerHari[i] <= 0 || indeksAktif === i) return null;
                  return (
                    <circle
                      key={daftar[i].tanggal}
                      cx={x}
                      cy={y}
                      r="3.25"
                      fill="var(--primary)"
                      stroke="var(--surface)"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    />
                  );
                })}

                {/* Garis & titik highlight saat inspeksi */}
                {titikAktif && (
                  <g aria-hidden="true">
                    <line
                      x1={titikAktif[0]}
                      x2={titikAktif[0]}
                      y1={padAtas}
                      y2={yDasar}
                      stroke="var(--border-control)"
                      strokeDasharray="3 3"
                      strokeWidth="1"
                    />
                    <circle
                      cx={titikAktif[0]}
                      cy={titikAktif[1]}
                      r="5.5"
                      fill="var(--primary)"
                      stroke="var(--surface)"
                      strokeWidth="2"
                    />
                  </g>
                )}

                {/* Area interaktif per hari tanpa celah di sepanjang plot */}
                {daftar.map((item, i) => {
                  const [x] = titik[i];
                  const xPrev = i > 0 ? titik[i - 1][0] : padKiri;
                  const xNext =
                    i < daftar.length - 1 ? titik[i + 1][0] : lebar - padKanan;
                  const rectX = i === 0 ? padKiri : (xPrev + x) / 2;
                  const rectKanan =
                    i === daftar.length - 1 ? lebar - padKanan : (x + xNext) / 2;
                  const rectWidth = Math.max(rectKanan - rectX, 1);

                  return (
                    <rect
                      key={item.tanggal}
                      x={rectX}
                      y={padAtas}
                      width={rectWidth}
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
                      y={tinggi - 4}
                      textAnchor={anchor}
                      fill="var(--text-muted)"
                      fontSize="11"
                    >
                      {formatTanggalPendek(daftar[idx].tanggal)}
                    </text>
                  );
                })}
              </svg>
            </div>
            <p className="px-1 text-xs text-muted-foreground">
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
  const daftar = STATUS_PESANAN_ORDER.map((key) => {
    const config = STATUS_PESANAN_CONFIG[key];
    return {
      key,
      label: config.label,
      badgeClass: config.className,
      barClass: BAR_STATUS_CLASS[key] ?? "bg-expired-text",
      jumlah: Number(peta[key] ?? 0),
    };
  });
  const total = daftar.reduce((acc, item) => acc + item.jumlah, 0);

  return (
    <Card className="flex h-full min-w-0 flex-col gap-0 rounded-xl border border-border-warm bg-surface p-0 shadow-none ring-0">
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

      <div className="flex flex-1 flex-col gap-3.5 p-4">
        {total === 0 ? (
          <div className="flex min-h-56 flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border-warm bg-admin/50 px-4 py-8 text-center">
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
            <ul className="flex flex-col gap-1">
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
                        href={hrefPesanan({
                          status: item.key,
                          periode: "30_hari",
                        })}
                        className={cn(
                          "flex min-h-11 items-center justify-between gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-admin xl:min-h-9",
                          FOKUS,
                        )}
                      >
                        {konten}
                      </Link>
                    ) : (
                      <div className="flex min-h-9 items-center justify-between gap-2 rounded-lg px-2 py-1.5 opacity-60">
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