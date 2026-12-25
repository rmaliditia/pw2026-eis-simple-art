import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requirePageAuth } from "@/lib/session";
import { Button } from "@/components/ui/button";
import TransactionStepper from "@/components/transaksi/TransactionStepper";
import CartClient from "@/components/keranjang/CartClient";

export const metadata = {
  title: "Keranjang Belanja — Ei's Simple Art",
  description:
    "Periksa produk rajut pilihanmu, atur jumlah pesanan, dan lanjutkan ke checkout di Ei's Simple Art.",
};

export default async function KeranjangPage() {
  // Wajib di luar try/catch karena redirect() di Next.js bekerja via throw
  const session = await requirePageAuth("/keranjang");

  const items = await prisma.keranjangItem.findMany({
    where: { userId: session.user.id },
    select: {
      id: true,
      userId: true,
      produkId: true,
      jumlah: true,
      pilihanWarna: true,
      catatanCustom: true,
      produk: {
        select: {
          id: true,
          nama: true,
          slug: true,
          harga: true,
          stok: true,
          gambarUrl: true,
          isHandmade: true,
          bisaCustom: true,
          estimasiHariPo: true,
          isAktif: true,
          kategori: {
            select: {
              id: true,
              nama: true,
              slug: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen flex flex-col bg-storefront text-foreground">
      <header className="sticky top-0 z-30 bg-surface border-b border-border-warm">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            nativeButton={false}
            render={<Link href="/katalog" aria-label="Kembali ke katalog" />}
            className="min-h-11 min-w-11 shrink-0 rounded-lg text-foreground hover:bg-storefront"
          >
            <ArrowLeft
              className="size-5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Button>
          <h1 className="text-xl lg:text-2xl font-semibold text-foreground">
            Keranjang Belanja
          </h1>
        </div>

        <TransactionStepper activeStep={1} />
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-4 lg:py-6 pb-28 lg:pb-10">
        <CartClient initialItems={items} />
      </main>
    </div>
  );
}
