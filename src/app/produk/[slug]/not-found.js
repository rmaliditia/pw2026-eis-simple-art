import Link from "next/link";

export const metadata = {
  title: "Produk Tidak Ditemukan | Ei's Simple Art",
  description:
    "Produk yang kamu cari tidak tersedia atau sudah tidak aktif di katalog Ei's Simple Art.",
};

export default function ProductNotFound() {
  return (
    <main className="min-h-[65vh] bg-[var(--bg-storefront)] px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 text-center sm:p-8">
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--secondary)]">
          404 · Produk Tidak Ditemukan
        </p>
        <h1 className="mt-2 text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
          Produk rajutan ini belum atau sudah tidak tersedia
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
          Tautan produk mungkin sudah diperbarui atau produknya sedang diarsipkan.
          Kamu bisa cek koleksi rajut dan alat merajut lainnya di katalog.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/katalog"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--primary)] px-5 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
          >
            Lihat Katalog
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--border-control)] bg-[var(--surface)] px-5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-storefront)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}