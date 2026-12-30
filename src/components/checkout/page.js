import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePageAuth } from "@/lib/session";
import { getProvinsi } from "@/lib/wilayah";
import CheckoutClient from "@/components/checkout/CheckoutClient";

export const metadata = {
  title: "Checkout",
  description:
    "Lengkapi alamat pengiriman dan selesaikan pembayaran pesanan rajutanmu di Ei's Simple Art.",
};

function parseItemIds(rawItems) {
  const raw = Array.isArray(rawItems) ? rawItems.join(",") : rawItems;
  if (typeof raw !== "string" || !raw.trim()) return [];
  return Array.from(
    new Set(
      raw
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean),
    ),
  ).slice(0, 100);
}

export default async function CheckoutPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const itemIds = parseItemIds(resolvedParams?.items);

  const returnTo =
    itemIds.length > 0
      ? `/checkout?items=${encodeURIComponent(itemIds.join(","))}`
      : "/checkout";

  // Wajib di luar try/catch agar redirect() Next.js tidak tertangkap catch
  const session = await requirePageAuth(returnTo);

  if (itemIds.length === 0) {
    redirect("/keranjang");
  }

  const [userProfile, rawItems, provinsiList] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        name: true,
        phone: true,
      },
    }),
    prisma.keranjangItem.findMany({
      where: {
        id: { in: itemIds },
        userId: session.user.id,
      },
      select: {
        id: true,
        produkId: true,
        jumlah: true,
        pilihanWarna: true,
        catatanCustom: true,
        produk: {
          select: {
            id: true,
            nama: true,
            harga: true,
            stok: true,
            bisaCustom: true,
            estimasiHariPo: true,
            isAktif: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    getProvinsi(),
  ]);

  const validItems = rawItems.filter(
    (item) => item.produk && item.produk.isAktif && item.produk.stok > 0,
  );

  if (validItems.length === 0) {
    redirect("/keranjang");
  }

  return (
    <CheckoutClient
      items={validItems}
      provinsiList={provinsiList}
      initialProfile={{
        namaPenerima: userProfile?.name || session.user.name || "",
        noHpPenerima: userProfile?.phone || "",
      }}
    />
  );
}
