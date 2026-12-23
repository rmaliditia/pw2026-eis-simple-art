import AdminMobileNav from "@/components/dashboard/AdminMobileNav";
import AdminSidebar from "@/components/dashboard/AdminSidebar";
import AdminTopbar from "@/components/dashboard/AdminTopbar";
import { prisma } from "@/lib/prisma";
import { requirePageAdmin } from "@/lib/session";

export const metadata = {
  title: "Dashboard Admin",
  description: "Kelola produk, kategori, dan pesanan Ei's Simple Art.",
  robots: { index: false, follow: false },
};

// Badge hanya pelengkap: kalau query gagal, dashboard tetap bisa dibuka.
async function hitungPesananPerluDiproses() {
  try {
    return await prisma.pesanan.count({
      where: { status: { in: ["LUNAS", "DIKEMAS"] } },
    });
  } catch (error) {
    console.error("Gagal menghitung pesanan untuk badge:", error);
    return 0;
  }
}

export default async function DashboardLayout({ children }) {
  // Jangan dibungkus try/catch: redirect() bekerja lewat throw.
  const session = await requirePageAdmin("/dashboard");
  const jumlahPesanan = await hitungPesananPerluDiproses();

  return (
    <div className="min-h-dvh bg-(--bg-admin) text-(--text-primary) lg:flex">
      <AdminSidebar
        namaAdmin={session.user.name}
        jumlahPesanan={jumlahPesanan}
      />
      <div className="min-w-0 flex-1">
        <AdminMobileNav
          namaAdmin={session.user.name}
          jumlahPesanan={jumlahPesanan}
        />
        <AdminTopbar />
        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}