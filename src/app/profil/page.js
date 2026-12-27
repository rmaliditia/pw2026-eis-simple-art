import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { requirePageAuth } from "@/lib/session";
import ProfilView from "@/components/profil/ProfilView";

export const metadata = {
  title: "Profil Saya",
  description:
    "Kelola informasi akun, foto profil, nomor kontak, dan akses pesanan Anda.",
};

export default async function ProfilPage() {
  const session = await requirePageAuth("/profil");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      image: true,
      role: true,
    },
  });

  if (!user) {
    redirect("/masuk?returnTo=%2Fprofil");
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 lg:px-8">
      <ProfilView initialUser={user} />
    </main>
  );
}
