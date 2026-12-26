"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Package,
  Pencil,
  Phone,
  X,
} from "lucide-react";

import { signOut } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EditProfilForm from "@/components/profil/EditProfilForm";
import ProfileAvatar from "@/components/profil/ProfileAvatar";
import ProfileToast from "@/components/profil/ProfileToast";

const PROFIL_TOAST_STORAGE_KEY = "eis_profil_toast";

export default function ProfilView({ initialUser }) {
  const router = useRouter();

  const [user, setUser] = useState(initialUser);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [toast, setToast] = useState(null);

  // Tampilkan notifikasi jika baru kembali dari sub-halaman /profil/edit (mobile)
  useEffect(() => {
    let timerId;
    try {
      const savedMessage = window.sessionStorage.getItem(
        PROFIL_TOAST_STORAGE_KEY,
      );
      if (savedMessage) {
        window.sessionStorage.removeItem(PROFIL_TOAST_STORAGE_KEY);
        timerId = window.setTimeout(() => {
          setToast({ type: "success", message: savedMessage });
        }, 0);
      }
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }

    return () => {
      if (timerId) window.clearTimeout(timerId);
    };
  }, []);

  const handleCloseToast = useCallback(() => {
    setToast(null);
  }, []);

  const displayName = user?.name?.trim() || "Pengguna";
  const displayPhone = user?.phone?.trim() || "";
  const isAdmin = user?.role === "ADMIN";
  const roleLabel = isAdmin ? "Admin" : "Pembeli";

  function handleEditTriggerClick(event) {
    // Desktop (>= 768px): buka modal ala Discord; Mobile (< 768px): lanjut ke /profil/edit
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 768px)").matches
    ) {
      event.preventDefault();
      setEditModalOpen(true);
    }
  }

  function handleUserUpdated(updatedUser, message) {
    if (updatedUser) {
      setUser(updatedUser);
    }
    if (message) {
      setToast({ type: "success", message });
    }
    router.refresh();
  }

  function handleEditSuccess(updatedUser, message) {
    if (updatedUser) {
      setUser(updatedUser);
    }
    setEditModalOpen(false);
    setToast({
      type: "success",
      message: message || "Profil berhasil diperbarui.",
    });
    router.refresh();
  }

  async function handleConfirmLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    try {
      const result = await signOut();
      if (result?.error) {
        setLogoutDialogOpen(false);
        setToast({
          type: "error",
          message: "Belum bisa keluar dari akun saat ini. Silakan coba lagi.",
        });
        setIsLoggingOut(false);
        return;
      }

      setLogoutDialogOpen(false);
      router.replace("/masuk");
      router.refresh();
    } catch {
      setLogoutDialogOpen(false);
      setToast({
        type: "error",
        message:
          "Koneksi terganggu saat keluar dari akun. Silakan coba lagi beberapa saat.",
      });
      setIsLoggingOut(false);
    }
  }

  return (
    <>
      <div className="space-y-6">
        <header className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] lg:text-2xl">
            Profil Saya
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Kelola informasi pribadi dan akses akun Anda di sini.
          </p>
        </header>

        {/* Bagian 1: Kartu Ringkasan Akun (Read-Only) */}
        <Card className="rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] text-[var(--text-primary)] shadow-none">
          <CardContent className="flex items-start gap-4 p-5 sm:items-center">
            <ProfileAvatar src={user?.image} name={displayName} size="lg" />

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-base font-semibold text-[var(--text-primary)]">
                  {displayName}
                </h2>
                <Badge
                  variant="outline"
                  className={
                    isAdmin
                      ? "rounded-full border-[var(--secondary)]/30 bg-[var(--secondary-tint)] px-2.5 py-0.5 text-xs font-medium text-[var(--secondary)]"
                      : "rounded-full border-[var(--border-warm)] bg-[var(--bg-storefront)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-muted)]"
                  }
                >
                  {roleLabel}
                </Badge>
              </div>

              <p className="break-all text-sm text-[var(--text-muted)]">
                {user?.email}
              </p>

              {displayPhone ? (
                <p className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                  <Phone
                    className="size-3.5 shrink-0 text-[var(--secondary)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="tabular-nums">{displayPhone}</span>
                </p>
              ) : (
                <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                  Nomor WhatsApp belum diisi — lengkapi di Edit Profil untuk isi
                  otomatis saat checkout.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Bagian 2: Menu Edit Profil */}
        <section aria-label="Pengaturan profil">
          <div className="overflow-hidden rounded-xl border border-[var(--border-warm)] bg-[var(--surface)]">
            <Link
              href="/profil/edit"
              onClick={handleEditTriggerClick}
              className="flex min-h-14 w-full items-center gap-3.5 px-4 py-3 text-left transition-colors hover:bg-[var(--bg-storefront)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)]"
            >
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-storefront)] text-[var(--primary)]"
              >
                <Pencil className="size-5" strokeWidth={1.75} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-[var(--text-primary)]">
                  Edit Profil
                </span>
                <span className="block text-xs text-[var(--text-muted)]">
                  Ubah foto profil, nama lengkap, atau nomor WhatsApp
                </span>
              </span>

              <ChevronRight
                className="size-5 shrink-0 text-[var(--text-muted)]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </Link>
          </div>
        </section>

        {/* Bagian 3: Kelompok Aktivitas & Pengelolaan */}
        <section
          aria-labelledby="profil-aktivitas-heading"
          className="space-y-2"
        >
          <h2
            id="profil-aktivitas-heading"
            className="px-1 text-xs font-medium tracking-wider text-[var(--text-muted)] uppercase"
          >
            Aktivitas &amp; Pengelolaan
          </h2>

          <div className="divide-y divide-[var(--border-warm)] overflow-hidden rounded-xl border border-[var(--border-warm)] bg-[var(--surface)]">
            <Link
              href="/pesanan"
              className="flex min-h-14 w-full items-center gap-3.5 px-4 py-3 transition-colors hover:bg-[var(--bg-storefront)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)]"
            >
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-storefront)] text-[var(--text-primary)]"
              >
                <Package className="size-5" strokeWidth={1.75} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-[var(--text-primary)]">
                  Pesanan Saya
                </span>
                <span className="block text-xs text-[var(--text-muted)]">
                  Pantau status rajutan, pembayaran, dan pengiriman
                </span>
              </span>

              <ChevronRight
                className="size-5 shrink-0 text-[var(--text-muted)]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </Link>

            {isAdmin ? (
              <Link
                href="/dashboard"
                className="flex min-h-14 w-full items-center gap-3.5 px-4 py-3 transition-colors hover:bg-[var(--bg-storefront)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)]"
              >
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[var(--secondary-tint)] text-[var(--secondary)]"
                >
                  <LayoutDashboard className="size-5" strokeWidth={1.75} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-[var(--text-primary)]">
                    Dashboard Admin
                  </span>
                  <span className="block text-xs text-[var(--text-muted)]">
                    Kelola katalog produk, kategori, stok, dan pesanan masuk
                  </span>
                </span>

                <ChevronRight
                  className="size-5 shrink-0 text-[var(--text-muted)]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
            ) : null}
          </div>
        </section>

        {/* Bagian 4: Keluar (Tanpa Header Kelompok) */}
        <section aria-label="Sesi akun">
          <div className="overflow-hidden rounded-xl border border-[var(--border-warm)] bg-[var(--surface)]">
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={() => setLogoutDialogOpen(true)}
              className="flex min-h-14 w-full items-center gap-3.5 px-4 py-3 text-left transition-colors hover:bg-[var(--danger-tint)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[var(--danger-tint)] text-[var(--danger)]"
              >
                <LogOut className="size-5" strokeWidth={1.75} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-[var(--danger)]">
                  {isLoggingOut ? "Keluar..." : "Keluar"}
                </span>
                <span className="block text-xs text-[var(--text-muted)]">
                  Akhiri sesi akun Anda pada perangkat ini
                </span>
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* Modal Edit Profil (Desktop >= 768px) */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent
          showCloseButton={false}
          className="max-h-[90dvh] w-full max-w-[calc(100%-2rem)] overflow-y-auto rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 text-[var(--text-primary)] shadow-[0_8px_24px_rgba(45,42,38,0.12)] ring-0 sm:max-w-lg"
        >
          <div className="flex items-start justify-between gap-3">
            <DialogHeader className="min-w-0 flex-1 gap-1">
              <DialogTitle className="text-lg font-semibold text-[var(--text-primary)]">
                Edit Profil
              </DialogTitle>
              <DialogDescription className="text-sm text-[var(--text-muted)]">
                Perbarui foto profil, nama lengkap, atau nomor WhatsApp Anda.
              </DialogDescription>
            </DialogHeader>

            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              aria-label="Tutup modal edit profil"
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-storefront)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
            >
              <X className="size-5" strokeWidth={1.75} />
            </button>
          </div>

          {editModalOpen ? (
            <EditProfilForm
              user={user}
              inModal
              onCancel={() => setEditModalOpen(false)}
              onUserUpdated={handleUserUpdated}
              onSuccess={handleEditSuccess}
              onNotify={(nextToast) => setToast(nextToast)}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Dialog Konfirmasi Keluar */}
      <ConfirmDialog
        open={logoutDialogOpen}
        onOpenChange={setLogoutDialogOpen}
        variant="destructive"
        title="Keluar dari akun?"
        description="Anda perlu masuk kembali untuk mengakses keranjang, profil, atau riwayat pesanan Anda."
        confirmLabel="Ya, Keluar"
        cancelLabel="Batal"
        loadingLabel="Keluar..."
        isLoading={isLoggingOut}
        onConfirm={handleConfirmLogout}
      />

      <ProfileToast toast={toast} onClose={handleCloseToast} hasBottomNav />
    </>
  );
}
