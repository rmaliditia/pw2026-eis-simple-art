"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import EditProfilForm from "@/components/profil/EditProfilForm";
import ProfileToast from "@/components/profil/ProfileToast";

const PROFIL_TOAST_STORAGE_KEY = "eis_profil_toast";

export default function EditProfilPageClient({ initialUser }) {
  const router = useRouter();
  const [user, setUser] = useState(initialUser);
  const [toast, setToast] = useState(null);

  const handleCloseToast = useCallback(() => {
    setToast(null);
  }, []);

  function handleUserUpdated(updatedUser, message) {
    if (updatedUser) {
      setUser(updatedUser);
    }
    if (message) {
      setToast({ type: "success", message });
    }
    router.refresh();
  }

  function handleSuccess(updatedUser, message) {
    if (updatedUser) {
      setUser(updatedUser);
    }
    try {
      window.sessionStorage.setItem(
        PROFIL_TOAST_STORAGE_KEY,
        message || "Profil berhasil diperbarui.",
      );
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
    router.replace("/profil");
    router.refresh();
  }

  return (
    <>
      <div className="space-y-5">
        <header className="flex items-center gap-2">
          <Link
            href="/profil"
            aria-label="Kembali ke halaman profil"
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-[var(--border-warm)] bg-[var(--surface)] text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-storefront)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-storefront)]"
          >
            <ArrowLeft className="size-5" strokeWidth={1.75} />
          </Link>

          <div className="min-w-0">
            <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] lg:text-2xl">
              Edit Profil
            </h1>
            <p className="text-xs text-[var(--text-muted)] sm:text-sm">
              Perbarui foto, nama lengkap, atau nomor WhatsApp Anda.
            </p>
          </div>
        </header>

        <Card className="rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] text-[var(--text-primary)] shadow-none">
          <CardContent className="p-5 sm:p-6">
            <EditProfilForm
              user={user}
              onCancel={() => router.push("/profil")}
              onUserUpdated={handleUserUpdated}
              onSuccess={handleSuccess}
              onNotify={(nextToast) => setToast(nextToast)}
            />
          </CardContent>
        </Card>
      </div>

      <ProfileToast
        toast={toast}
        onClose={handleCloseToast}
        hasBottomNav={false}
      />
    </>
  );
}
