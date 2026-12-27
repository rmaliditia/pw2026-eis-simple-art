import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { requirePageAuth } from "@/lib/session";
import EditProfilPageClient from "@/components/profil/EditProfilPageClient";

export const metadata = {
  title: "Edit Profil",
  description:
    "Perbarui foto profil, nama lengkap, dan nomor WhatsApp akun Anda.",
};

export default async function EditProfilPage() {
  const session = await requirePageAuth("/profil/edit");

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
    redirect("/masuk?returnTo=%2Fprofil%2Fedit");
  }

  return (
    <main className="mx-auto w-full max-w-lg px-4 py-6 sm:px-6 lg:px-8">
      <EditProfilPageClient initialUser={user} />
    </main>
  );
}
