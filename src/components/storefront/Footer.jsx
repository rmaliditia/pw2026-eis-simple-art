import Link from "next/link";
import { Clock, MapPin, MessageCircle } from "lucide-react";

const QUICK_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/katalog", label: "Katalog Produk" },
  { href: "/tentang", label: "Tentang Kami" },
  { href: "/keranjang", label: "Keranjang" },
  { href: "/pesanan", label: "Pesanan Saya" },
];

const WHATSAPP_URL = "https://wa.me/6288270883456";
const WHATSAPP_DISPLAY = "0882-7088-3456";

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border-warm)] bg-[var(--surface)] text-[var(--text-primary)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 lg:gap-10">
          <div className="md:col-span-4">
            <Link
              href="/"
              className={`inline-flex min-h-11 items-center rounded-lg text-lg font-semibold tracking-tight text-[var(--text-primary)] transition-colors hover:text-[var(--primary)] md:text-xl ${FOCUS_RING}`}
            >
              Ei&apos;s Simple Art
            </Link>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[var(--text-muted)]">
              Usaha rumahan kerajinan rajutan tangan dari Ciawigebang, Kuningan.
              Menghadirkan amigurumi, dompet rajut, aksesori, dan perlengkapan
              rajut pilihan yang dibuat dengan teliti.
            </p>
          </div>

          <nav aria-label="Tautan cepat" className="md:col-span-3">
            <h2 className="text-sm font-semibold tracking-wide text-[var(--text-primary)]">
              Tautan Cepat
            </h2>
            <ul className="mt-2 flex flex-col">
              {QUICK_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`inline-flex min-h-11 min-w-11 items-center rounded-lg text-sm font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--primary)] ${FOCUS_RING}`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-5">
            <h2 className="text-sm font-semibold tracking-wide text-[var(--text-primary)]">
              Lokasi &amp; Kontak
            </h2>
            <address className="mt-3 space-y-3 text-sm not-italic text-[var(--text-muted)]">
              <div className="flex items-start gap-2.5">
                <MapPin
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="mt-0.5 size-4 shrink-0 text-[var(--primary)]"
                />
                <p className="leading-relaxed">
                  Dusun Cimuda No.12, RT.1/RW.4, Desa Mekarjaya, Kec.
                  Ciawigebang, Kab. Kuningan, Jawa Barat 45591
                </p>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="mt-0.5 size-4 shrink-0 text-[var(--primary)]"
                />
                <p className="leading-relaxed">
                  Jam operasional: 09.00–17.00 WIB
                  <span className="block text-xs text-[var(--text-muted)]">
                    Mohon konfirmasi via WhatsApp terlebih dahulu sebelum
                    berkunjung.
                  </span>
                </p>
              </div>

              <div>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Hubungi WhatsApp Ei's Simple Art di ${WHATSAPP_DISPLAY} (membuka tab baru)`}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-[var(--secondary)] underline-offset-4 transition-colors hover:underline ${FOCUS_RING}`}
                >
                  <MessageCircle
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="size-4 shrink-0"
                  />
                  <span>WhatsApp: {WHATSAPP_DISPLAY}</span>
                </a>
              </div>
            </address>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-[var(--border-warm)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {currentYear} Ei&apos;s Simple Art. Seluruh hak cipta
            dilindungi.
          </p>
          <p>Kerajinan Rajut Rumahan &bull; Kuningan, Jawa Barat</p>
        </div>
      </div>
    </footer>
  );
}
