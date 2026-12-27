import { prisma } from "@/lib/prisma";
import { getServerSession, isAdmin } from "@/lib/session";
import Footer from "./Footer";
import StorefrontChrome from "./StorefrontChrome";

const ACTIVE_ORDER_STATUSES = ["MENUNGGU_PEMBAYARAN", "DIKIRIM"];

export default async function StorefrontShell({ children }) {
  let isLoggedIn = false;
  let isAdminUser = false;
  let userName = null;
  let cartCount = 0;
  let activeOrderCount = 0;

  try {
    const session = await getServerSession();
    const userId = session?.user?.id;

    if (userId) {
      isLoggedIn = true;
      isAdminUser = Boolean(isAdmin(session));
      userName = session.user.name ?? null;

      const [cartAggregate, orderCount] = await Promise.all([
        prisma.keranjangItem.aggregate({
          where: { userId },
          _sum: { jumlah: true },
        }),
        prisma.pesanan.count({
          where: {
            userId,
            status: {
              in: ACTIVE_ORDER_STATUSES,
            },
          },
        }),
      ]);

      cartCount = cartAggregate?._sum?.jumlah ?? 0;
      activeOrderCount = orderCount ?? 0;
    }
  } catch {
    // Fallback aman ke mode tamu saat prerender statis (mis. /_not-found) atau gangguan koneksi sementara
  }

  return (
    <StorefrontChrome
      isLoggedIn={isLoggedIn}
      isAdminUser={isAdminUser}
      userName={userName}
      cartCount={cartCount}
      activeOrderCount={activeOrderCount}
      footer={<Footer />}
    >
      {children}
    </StorefrontChrome>
  );
}
