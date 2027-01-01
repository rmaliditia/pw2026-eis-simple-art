import TransactionStepper from "@/components/transaksi/TransactionStepper";
import PesananClient from "@/components/pesanan/PesananClient";
import { prisma } from "@/lib/prisma";
import { requirePageAuth } from "@/lib/session";

export const metadata = {
  title: "Pesanan Saya",
  description:
    "Pantau status pengerjaan rajutan, nomor resi pengiriman, dan riwayat pesanan Anda di Ei's Simple Art.",
};

export default async function PesananPage() {
  const session = await requirePageAuth("/pesanan");

  const orders = await prisma.pesanan.findMany({
    where: { userId: session.user.id },
    select: {
      id: true,
      kodePesanan: true,
      namaPenerima: true,
      subtotal: true,
      ongkosKirim: true,
      totalBayar: true,
      status: true,
      snapToken: true,
      snapRedirectUrl: true,
      kurir: true,
      nomorResi: true,
      createdAt: true,
      detailPesanan: {
        select: {
          id: true,
          produkId: true,
          namaProdukSnapshot: true,
          hargaSnapshot: true,
          gambarUrlSnapshot: true,
          isHandmadeSnapshot: true,
          jumlah: true,
          subtotalItem: true,
          pilihanWarna: true,
          catatanCustom: true,
        },
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const initialOrders = orders.map((order) => ({
    ...order,
    createdAt: order.createdAt.toISOString(),
  }));

  return (
    <div className="min-h-full bg-storefront pb-10 md:pb-12">
      <div className="border-b border-border-warm bg-surface">
        <div className="mx-auto max-w-4xl px-4 py-4 sm:px-6 lg:px-8">
          <h1 className="text-xl font-semibold tracking-tight text-foreground lg:text-2xl">
            Pesanan Saya
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Pantau status pengerjaan rajutan, nomor resi, dan riwayat transaksi
            Anda.
          </p>
        </div>
        <TransactionStepper activeStep={4} allowBackNavigation={false} />
      </div>

      <section
        aria-label="Daftar pesanan saya"
        className="mx-auto max-w-4xl px-4 py-5 sm:px-6 lg:px-8"
      >
        <PesananClient initialOrders={initialOrders} />
      </section>
    </div>
  );
}
