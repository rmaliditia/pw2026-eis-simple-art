import Link from "next/link";
import { Home, LayoutGrid, Scissors } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Halaman Tidak Ditemukan",
  description:
    "Halaman yang Anda cari tidak tersedia atau telah dipindahkan. Kembali ke beranda atau lihat katalog kerajinan rajut Ei's Simple Art.",
};

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]";

export default function NotFound() {
  return (
    <section
      aria-labelledby="not-found-title"
      className="mx-auto flex min-h-[calc(100dvh-16rem)] max-w-7xl items-center justify-center px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="w-full max-w-lg rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] px-6 py-10 text-center sm:px-10 sm:py-12">
        <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full border border-[var(--border-warm)] bg-[var(--bg-storefront)]">
          <Scissors
            aria-hidden="true"
            strokeWidth={1.75}
            className="size-7 text-[var(--primary-decorative)]"
          />
        </div>

        <p className="inline-flex items-center rounded-full border border-[var(--border-warm)] bg-[var(--bg-storefront)] px-3 py-1 text-xs font-semibold tracking-wider text-[var(--primary)]">
          KODE 404
        </p>

        <h1
          id="not-found-title"
          className="mt-4 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl"
        >
          Halaman Tidak Ditemukan
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
          Halaman atau produk yang kamu cari tidak ditemukan. Yuk, kembali ke
          beranda atau lihat koleksi rajutan kami.
        </p>

        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <Button
            render={<Link href="/" />}
            nativeButton={false}
            className={`min-h-11 min-w-11 gap-2 rounded-lg bg-[var(--primary)] px-5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)] ${FOCUS_RING}`}
          >
            <Home aria-hidden="true" strokeWidth={1.75} className="size-4" />
            <span>Kembali ke Beranda</span>
          </Button>

          <Button
            variant="outline"
            render={<Link href="/katalog" />}
            nativeButton={false}
            className={`min-h-11 min-w-11 gap-2 rounded-lg border-[var(--border-control)] bg-[var(--surface)] px-5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-storefront)] hover:text-[var(--primary)] ${FOCUS_RING}`}
          >
            <LayoutGrid
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-4"
            />
            <span>Jelajahi Katalog</span>
          </Button>
        </div>
      </div>
    </section>
  );
}
