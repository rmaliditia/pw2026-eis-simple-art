import { prisma } from "@/lib/prisma";
import { requirePageAuth } from "@/lib/session";
import CartClient from "@/components/keranjang/CartClient";

export const metadata = {
  title: "Keranjang Belanja",
  description:
    "Periksa kembali pilihan produk rajut, warna, jumlah, dan catatan custom sebelum melanjutkan ke checkout di Ei's Simple Art.",
};

export default async function KeranjangPage() {
  // Wajib di luar try/catch agar redirect() Next.js tidak tertangkap catch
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

  return <CartClient initialItems={items} />;
}
