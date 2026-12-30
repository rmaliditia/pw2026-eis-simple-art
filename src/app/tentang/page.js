import Link from "next/link";
import { MapPin, Clock, MessageCircle, ShieldCheck, Scissors, ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Tentang Kami | Ei's Simple Art",
  description:
    "Kenali Ei's Simple Art, usaha rumahan kerajinan rajut tangan di Ciawigebang, Kuningan, layanan jasa jahit & permak, serta kebijakan garansi retur.",
};

const WA_URL =
  "https://wa.me/6288270883456?text=Halo%20Ei%27s%20Simple%20Art%2C%20saya%20ingin%20konsultasi%20mengenai%20jasa%20jahit%20%2F%20permak%20atau%20produk%20rajut.";

const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Dusun+Cimuda+No.12+Desa+Mekarjaya+Ciawigebang+Kuningan+Jawa+Barat+45591";

const GARANSI_POIN = [
  "Klaim berlaku maksimal 3×24 jam sejak paket berstatus diterima menurut sistem kurir.",
  "Wajib melampirkan video unboxing utuh tanpa jeda atau edit sejak paket masih tersegel.",
  "Berlaku khusus untuk cacat produksi (rajutan terlepas, komponen kurang) atau salah kirim varian/jumlah; tidak berlaku untuk perubahan selera pada pesanan custom.",
  "Solusi berupa perbaikan, penggantian barang baru, atau refund; ongkos kirim retur ditanggung Ei's Simple Art jika kesalahan berasal dari pihak penjual.",
];

export default function TentangPage() {
  return (
    <main className="min-h-screen bg-[var(--bg-storefront)] px-4 py-8 text-[var(--text-primary)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-storefront)]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            Kembali ke Beranda
          </Link>
          <span className="rounded-full bg-[var(--secondary-tint)] px-3 py-1 text-xs font-medium text-[var(--secondary)]">
            Usaha Rumahan
          </span>
        </div>

        <section className="rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] p-6">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--secondary)]">
            Ciawigebang, Kuningan
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight lg:text-3xl">
            Tentang Ei&apos;s Simple Art
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
            Ei&apos;s Simple Art adalah usaha rumahan kerajinan rajut tangan di Kabupaten
            Kuningan, Jawa Barat. Kami melayani tiga lini utama: produk rajut jadi
            (amigurumi, tas, dompet, dan aksesoris), alat &amp; bahan merajut, serta
            jasa jahit dan permak pakaian lokal.
          </p>
        </section>

        <section className="rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] p-6">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primary)]" strokeWidth={1.75} />
            <div className="space-y-2">
              <h2 className="text-base font-medium lg:text-lg">Lokasi &amp; Jam Operasional</h2>
              <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                Dusun Cimuda No.12, RT.1/RW.4, Desa Mekarjaya, Kec. Ciawigebang, Kab.
                Kuningan, Jawa Barat 45591.
              </p>
              <div className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
                <Clock className="h-4 w-4 shrink-0 text-[var(--secondary)]" strokeWidth={1.75} />
                <span>
                  Senin–Jumat / Hari kerja 09.00–17.00 WIB (tutup malam; konfirmasi WA
                  sebelum berkunjung).
                </span>
              </div>
              <div className="pt-2">
                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border-control)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
                >
                  Buka Petunjuk Arah
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] p-6">
          <div className="flex items-start gap-3">
            <Scissors className="mt-0.5 h-5 w-5 shrink-0 text-[var(--secondary)]" strokeWidth={1.75} />
            <div className="space-y-3">
              <h2 className="text-base font-medium lg:text-lg">
                Jasa Jahit &amp; Permak (Non-Checkout)
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                Layanan desain sederhana, jahit baru, dan permak pakaian dikerjakan
                langsung di rumah produksi Ciawigebang. Pemesanan jasa tidak melewati
                keranjang belanja online—silakan diskusi kebutuhanmu dulu via WhatsApp.
              </p>
              <a
                href={WA_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--primary)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.75} />
                Konsultasi Jahit via WhatsApp (0882-7088-3456)
              </a>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] p-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--secondary)]" strokeWidth={1.75} />
            <div className="space-y-3">
              <h2 className="text-base font-medium lg:text-lg">
                Kebijakan Garansi Retur Barang Cacat
              </h2>
              <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[var(--text-muted)]">
                {GARANSI_POIN.map((poin) => (
                  <li key={poin}>{poin}</li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
