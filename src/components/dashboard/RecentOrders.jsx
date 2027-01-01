import Link from "next/link";
import { ArrowRight, ClipboardList } from "lucide-react";
import StatusBadge from "@/components/shared/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatRupiah, formatTanggalWaktu } from "@/lib/format";
import { cn } from "@/lib/utils";

const FOKUS =
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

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
      href="/dashboard/pesanan"
      aria-label={`Detail pesanan ${kodePesanan}`}
      className={cn(
        buttonVariants({ variant: "outline" }),
        "h-auto min-h-11 min-w-11 border-border-control bg-surface px-4 text-foreground",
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
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Daftar pesanan terbaru</caption>
        <thead className="border-b border-border-warm text-xs text-muted-foreground">
          <tr>
            <th scope="col" className="sticky left-0 bg-surface px-4 py-3 font-medium shadow-sticky">
              Kode Pesanan
            </th>
            <th scope="col" className="px-4 py-3 font-medium">Pembeli</th>
            <th scope="col" className="px-4 py-3 font-medium">Ringkasan</th>
            <th scope="col" className="px-4 py-3 font-medium">Total Bayar</th>
            <th scope="col" className="px-4 py-3 font-medium">Status</th>
            <th scope="col" className="sticky right-0 bg-surface px-4 py-3 text-right font-medium shadow-[-6px_0_12px_-6px_rgba(45,42,38,0.12)]">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-warm">
          {pesanan.map((item) => (
            <tr key={item.id}>
              <th scope="row" className="sticky left-0 bg-surface px-4 py-3 font-medium whitespace-nowrap shadow-sticky">
                {item.kodePesanan}
                <span className="block text-xs font-normal text-muted-foreground">
                  {formatTanggalWaktu(item.createdAt)}
                </span>
              </th>
              <td className="px-4 py-3">{item.namaPenerima}</td>
              <td className="min-w-48 px-4 py-3">
                {ringkasProduk(item.detailPesanan)}
              </td>
              <td className="px-4 py-3 font-semibold whitespace-nowrap tabular-nums">
                {formatRupiah(item.totalBayar)}
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={item.status} />
              </td>
              <td className="sticky right-0 bg-surface px-4 py-3 text-right shadow-[-6px_0_12px_-6px_rgba(45,42,38,0.12)]">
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
              <p className="font-medium wrap-break-word">{item.kodePesanan}</p>
              <p className="text-xs text-muted-foreground">
                {formatTanggalWaktu(item.createdAt)}
              </p>
            </div>
            <StatusBadge status={item.status} />
          </div>
          <div className="wrap-break-word">
            <p>{item.namaPenerima}</p>
            <p className="text-muted-foreground">
              {ringkasProduk(item.detailPesanan)}
            </p>
          </div>
          <p className="font-semibold tabular-nums">
            {formatRupiah(item.totalBayar)}
          </p>
          <TombolDetail kodePesanan={item.kodePesanan} className="w-full" />
        </li>
      ))}
    </ul>
  );
}

export default function RecentOrders({ pesanan }) {
  return (
    <section aria-labelledby="pesanan-terbaru-judul">
      <Card className="gap-0 border border-border-warm bg-surface py-0 shadow-none ring-0">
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