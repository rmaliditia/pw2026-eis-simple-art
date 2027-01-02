import Link from "next/link";
import { ArrowRight, ClipboardList } from "lucide-react";
import StatusBadge from "@/components/shared/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatRupiah, formatTanggalWaktu } from "@/lib/format";
import { cn } from "@/lib/utils";

const FOKUS =
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

const HEAD =
  "border-b border-border-warm bg-admin px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground";
const CELL =
  "border-b border-border-warm bg-surface px-4 py-3 whitespace-nowrap group-last:border-b-0 group-hover:bg-admin";

// Sticky bertahap agar kolom tengah tidak terjepit di layar tablet/laptop
const STICKY_KODE = "xl:sticky xl:left-0 xl:z-10 xl:shadow-sticky";
const STICKY_AKSI =
  "text-right lg:sticky lg:right-0 lg:z-10 lg:shadow-[-6px_0_12px_-6px_color-mix(in_srgb,var(--text-primary)_12%,transparent)]";

function ringkasProduk(detailPesanan) {
  if (!detailPesanan?.length) return "Tidak ada rincian produk";

  const [pertama, ...lainnya] = detailPesanan;
  const teks = `${pertama.namaProdukSnapshot} x${pertama.jumlah}`;
  return lainnya.length > 0
    ? `${teks}, +${lainnya.length} produk lain`
    : teks;
}

function TombolDetail({ kodePesanan, className }) {
  return (
    <Link
      href={`/dashboard/pesanan?cari=${encodeURIComponent(kodePesanan)}`}
      aria-label={`Detail pesanan ${kodePesanan}`}
      className={cn(
        buttonVariants({ variant: "outline" }),
        "h-auto min-h-11 min-w-11 border-border-control bg-surface px-4 text-foreground hover:bg-admin hover:text-foreground",
        FOKUS,
        className,
      )}
    >
      Detail
    </Link>
  );
}

function DaftarKosong() {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
      <ClipboardList
        size={40}
        strokeWidth={1.75}
        aria-hidden="true"
        className="text-primary-decorative"
      />
      <div>
        <p className="text-sm font-semibold text-foreground">
          Belum ada pesanan
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Pastikan produk dan stok sudah siap agar pembeli bisa memesan.
        </p>
      </div>
      <Link
        href="/dashboard/produk"
        className={cn(buttonVariants(), "h-auto min-h-11 px-4", FOKUS)}
      >
        Kelola Produk
      </Link>
    </div>
  );
}

function TabelPesanan({ pesanan }) {
  return (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full border-separate border-spacing-0 text-left text-sm">
        <caption className="sr-only">Daftar pesanan terbaru</caption>
        <thead>
          <tr>
            <th scope="col" className={cn(HEAD, STICKY_KODE)}>
              Kode Pesanan
            </th>
            <th scope="col" className={HEAD}>
              Pembeli
            </th>
            <th scope="col" className={HEAD}>
              Ringkasan
            </th>
            <th scope="col" className={HEAD}>
              Total Bayar
            </th>
            <th scope="col" className={HEAD}>
              Status
            </th>
            <th scope="col" className={cn(HEAD, STICKY_AKSI)}>
              Aksi
            </th>
          </tr>
        </thead>
        <tbody>
          {pesanan.map((item) => (
            <tr key={item.id} className="group">
              <th
                scope="row"
                className={cn(CELL, STICKY_KODE, "font-semibold text-foreground")}
              >
                <span className="tabular-nums">{item.kodePesanan}</span>
                <span className="mt-0.5 block text-xs font-normal text-muted-foreground tabular-nums">
                  {formatTanggalWaktu(item.createdAt)}
                </span>
              </th>
              <td className={cn(CELL, "max-w-44 truncate text-foreground")}>
                {item.namaPenerima}
              </td>
              <td
                title={ringkasProduk(item.detailPesanan)}
                className={cn(
                  CELL,
                  "max-w-56 truncate whitespace-normal text-muted-foreground",
                )}
              >
                <span className="line-clamp-2 text-foreground">
                  {ringkasProduk(item.detailPesanan)}
                </span>
              </td>
              <td className={cn(CELL, "font-semibold text-foreground tabular-nums")}>
                {formatRupiah(item.totalBayar)}
              </td>
              <td className={CELL}>
                <StatusBadge status={item.status} />
              </td>
              <td className={cn(CELL, STICKY_AKSI)}>
                <TombolDetail kodePesanan={item.kodePesanan} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function KartuPesanan({ pesanan }) {
  return (
    <ul className="divide-y divide-border-warm md:hidden">
      {pesanan.map((item) => (
        <li key={item.id} className="flex flex-col gap-3 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-semibold wrap-break-word text-foreground tabular-nums">
                {item.kodePesanan}
              </p>
              <p className="text-xs text-muted-foreground tabular-nums">
                {formatTanggalWaktu(item.createdAt)}
              </p>
            </div>
            <StatusBadge status={item.status} />
          </div>
          <div className="wrap-break-word">
            <p className="font-medium text-foreground">{item.namaPenerima}</p>
            <p className="text-sm text-muted-foreground">
              {ringkasProduk(item.detailPesanan)}
            </p>
          </div>
          <p className="font-semibold text-foreground tabular-nums">
            {formatRupiah(item.totalBayar)}
          </p>
          <TombolDetail kodePesanan={item.kodePesanan} className="w-full" />
        </li>
      ))}
    </ul>
  );
}

export default function RecentOrders({ pesanan = [] }) {
  return (
    <section aria-labelledby="pesanan-terbaru-judul">
      <Card className="gap-0 overflow-hidden border border-border-warm bg-surface py-0 shadow-none ring-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm px-4 py-2">
          <h2
            id="pesanan-terbaru-judul"
            className="py-2 text-base font-semibold text-foreground"
          >
            Pesanan Terbaru
          </h2>
          {pesanan.length > 0 && (
            <Link
              href="/dashboard/pesanan"
              className={cn(
                buttonVariants({ variant: "link" }),
                "h-auto min-h-11 px-1",
                FOKUS,
              )}
            >
              Lihat Semua Pesanan
              <ArrowRight aria-hidden="true" />
            </Link>
          )}
        </div>

        {pesanan.length === 0 ? (
          <DaftarKosong />
        ) : (
          <>
            <TabelPesanan pesanan={pesanan} />
            <KartuPesanan pesanan={pesanan} />
          </>
        )}
      </Card>
    </section>
  );
}