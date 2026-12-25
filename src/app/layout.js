import { Plus_Jakarta_Sans } from "next/font/google";
import StorefrontShell from "@/components/storefront/StorefrontShell";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // Wajib agar env(safe-area-inset-bottom) aktif di Bottom Nav mobile
  themeColor: "#FAF7F2",
};

export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  ),
  title: {
    default: "Ei's Simple Art — Kerajinan Rajut Tangan & Jasa Jahit Kuningan",
    template: "%s | Ei's Simple Art",
  },
  description:
    "Usaha rumahan kerajinan rajut tangan handmade di Dusun Cimuda No.12, Kec. Ciawigebang, Kab. Kuningan. Sedia boneka amigurumi, tas, dompet, aksesoris rajut, alat & bahan merajut, serta jasa jahit dan permak.",
  openGraph: {
    title: "Ei's Simple Art — Kerajinan Rajut Tangan & Jasa Jahit Kuningan",
    description:
      "Produk rajut tangan 100% handmade bisa custom, alat & bahan merajut, serta jasa jahit dan permak di Ciawigebang, Kuningan.",
    locale: "id_ID",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={plusJakartaSans.variable}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <StorefrontShell>{children}</StorefrontShell>
      </body>
    </html>
  );
}
