"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  Loader2,
  RotateCcw,
  Trash2,
} from "lucide-react";

import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ProfileAvatar from "@/components/profil/ProfileAvatar";

const NAME_MIN_LENGTH = 2;
const NAME_MAX_LENGTH = 100;
const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const INDONESIA_PHONE_REGEX = /^(?:\+62|62|0)8\d{8,13}$/;

function normalizePhone(value) {
  return value.trim().replace(/[\s-]+/g, "");
}

function validateName(value) {
  const trimmed = value.trim();
  if (!trimmed) return "Nama lengkap tidak boleh kosong.";
  if (trimmed.length < NAME_MIN_LENGTH) {
    return `Nama lengkap minimal terdiri dari ${NAME_MIN_LENGTH} karakter.`;
  }
  if (trimmed.length > NAME_MAX_LENGTH) {
    return `Nama lengkap maksimal ${NAME_MAX_LENGTH} karakter.`;
  }
  return "";
}

function validatePhone(value) {
  const trimmed = value.trim();
  if (!trimmed) return "";

  const normalized = normalizePhone(trimmed);
  if (!INDONESIA_PHONE_REGEX.test(normalized)) {
    return "Gunakan nomor HP Indonesia yang valid (awal 08, 628, atau +628).";
  }
  return "";
}

export default function EditProfilForm({
  user,
  onSuccess,
  onUserUpdated,
  onCancel,
  onNotify,
  inModal = false,
}) {
  const fileInputRef = useRef(null);

  const initialName = user?.name ?? "";
  const initialPhone = user?.phone ?? "";

  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [currentImage, setCurrentImage] = useState(user?.image ?? null);

  const [pendingFile, setPendingFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const [fieldErrors, setFieldErrors] = useState({
    name: "",
    phone: "",
    photo: "",
  });
  const [formError, setFormError] = useState("");

  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [confirmDeletePhotoOpen, setConfirmDeletePhotoOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeletingPhoto, setIsDeletingPhoto] = useState(false);

  const isBusy = isSaving || isDeletingPhoto;

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const trimmedName = name.trim();
  const normalizedPhone = normalizePhone(phone);
  const normalizedInitialPhone = normalizePhone(initialPhone);

  const hasTextChanges =
    trimmedName !== initialName.trim() ||
    normalizedPhone !== normalizedInitialPhone;
  const hasPhotoChanges = Boolean(pendingFile);
  const hasChanges = hasTextChanges || hasPhotoChanges;

  function clearPendingPhoto() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPendingFile(null);
    setPreviewUrl(null);
    setFieldErrors((prev) => ({ ...prev, photo: "" }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setFormError("");

    if (!ALLOWED_PHOTO_TYPES.has(file.type) || file.size > MAX_PHOTO_BYTES) {
      setFieldErrors((prev) => ({
        ...prev,
        photo: "Ukuran foto maksimal 2 MB dengan format JPG, PNG, atau WebP.",
      }));
      event.target.value = "";
      return;
    }

    if (file.size <= 0) {
      setFieldErrors((prev) => ({
        ...prev,
        photo: "File foto terlihat kosong. Silakan pilih foto lain.",
      }));
      event.target.value = "";
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const nextPreview = URL.createObjectURL(file);
    setPendingFile(file);
    setPreviewUrl(nextPreview);
    setFieldErrors((prev) => ({ ...prev, photo: "" }));
  }

  function handleNameChange(event) {
    const nextValue = event.target.value;
    setName(nextValue);
    setFormError("");
    if (fieldErrors.name) {
      setFieldErrors((prev) => ({ ...prev, name: validateName(nextValue) }));
    }
  }

  function handlePhoneChange(event) {
    const nextValue = event.target.value;
    setPhone(nextValue);
    setFormError("");
    if (fieldErrors.phone) {
      setFieldErrors((prev) => ({ ...prev, phone: validatePhone(nextValue) }));
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (isBusy) return;

    const nameError = validateName(name);
    const phoneError = validatePhone(phone);

    setFieldErrors((prev) => ({
      ...prev,
      name: nameError,
      phone: phoneError,
    }));
    setFormError("");

    if (nameError || phoneError) {
      return;
    }

    if (!hasChanges) {
      return;
    }

    setConfirmSaveOpen(true);
  }

  async function handleConfirmSave() {
    if (isBusy) return;

    setIsSaving(true);
    setFormError("");

    let latestUser = {
      ...user,
      image: currentImage,
    };
    let uploadedPhoto = false;

    try {
      if (pendingFile) {
        const formData = new FormData();
        formData.append("file", pendingFile);

        const photoRes = await fetch("/api/profil/foto", {
          method: "POST",
          body: formData,
        });
        const photoJson = await photoRes.json().catch(() => ({}));

        if (!photoRes.ok) {
          const photoErrMsg =
            photoJson?.details?.file ||
            photoJson?.error ||
            "Foto profil belum dapat diunggah. Silakan coba lagi.";
          setFieldErrors((prev) => ({ ...prev, photo: photoErrMsg }));
          setFormError(photoErrMsg);
          setConfirmSaveOpen(false);
          onNotify?.({ type: "error", message: photoErrMsg });
          return;
        }

        if (photoJson?.data) {
          latestUser = photoJson.data;
          setCurrentImage(photoJson.data.image ?? null);
          uploadedPhoto = true;
          clearPendingPhoto();
          onUserUpdated?.(photoJson.data);
        }
      }

      if (hasTextChanges) {
        const profilRes = await fetch("/api/profil", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: trimmedName,
            phone: normalizedPhone || null,
          }),
        });
        const profilJson = await profilRes.json().catch(() => ({}));

        if (!profilRes.ok) {
          if (profilJson?.details) {
            setFieldErrors((prev) => ({
              ...prev,
              name: profilJson.details.name || prev.name,
              phone: profilJson.details.phone || prev.phone,
            }));
          }
          const errMsg =
            profilJson?.error ||
            "Perubahan profil belum dapat disimpan. Silakan coba lagi.";
          setFormError(errMsg);
          setConfirmSaveOpen(false);
          onNotify?.({ type: "error", message: errMsg });
          return;
        }

        if (profilJson?.data) {
          latestUser = profilJson.data;
        }
      }

      setConfirmSaveOpen(false);

      const successMessage =
        uploadedPhoto && hasTextChanges
          ? "Profil dan foto berhasil diperbarui."
          : uploadedPhoto
            ? "Foto profil berhasil diperbarui."
            : "Profil berhasil diperbarui.";

      onSuccess?.(latestUser, successMessage);
    } catch {
      const networkMsg =
        "Koneksi terganggu saat menyimpan profil. Silakan periksa internet Anda dan coba lagi.";
      setFormError(networkMsg);
      setConfirmSaveOpen(false);
      onNotify?.({ type: "error", message: networkMsg });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleConfirmDeletePhoto() {
    if (isBusy) return;

    setIsDeletingPhoto(true);
    setFormError("");
    setFieldErrors((prev) => ({ ...prev, photo: "" }));

    try {
      const res = await fetch("/api/profil/foto", {
        method: "DELETE",
      });
      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        const errMsg =
          json?.error ||
          "Foto profil belum dapat dihapus saat ini. Silakan coba lagi.";
        setFormError(errMsg);
        setConfirmDeletePhotoOpen(false);
        onNotify?.({ type: "error", message: errMsg });
        return;
      }

      clearPendingPhoto();
      const updatedUser = json?.data ?? { ...user, image: null };
      setCurrentImage(updatedUser.image ?? null);
      setConfirmDeletePhotoOpen(false);
      onUserUpdated?.(updatedUser, "Foto profil berhasil dihapus.");
    } catch {
      const networkMsg =
        "Koneksi terganggu saat menghapus foto profil. Silakan coba lagi.";
      setFormError(networkMsg);
      setConfirmDeletePhotoOpen(false);
      onNotify?.({ type: "error", message: networkMsg });
    } finally {
      setIsDeletingPhoto(false);
    }
  }

  const displayedAvatar = previewUrl || currentImage;

  return (
    <>
      <form
        onSubmit={handleSubmit}
        noValidate
        className={inModal ? "space-y-5" : "space-y-6"}
      >
        {/* Bagian Foto Profil */}
        <div className="rounded-xl border border-[var(--border-warm)] bg-[var(--bg-storefront)]/60 p-4">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
            <ProfileAvatar
              src={displayedAvatar}
              name={name || user?.name}
              size="xl"
            />

            <div className="min-w-0 flex-1 space-y-2.5 text-center sm:text-left">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Foto Profil
                </p>
                <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                  Format JPG, PNG, atau WebP. Maksimal 2 MB.
                </p>
              </div>

              {pendingFile ? (
                <p className="inline-flex items-center rounded-full bg-[var(--secondary-tint)] px-2.5 py-1 text-xs font-medium text-[var(--secondary)]">
                  Foto baru siap disimpan
                </p>
              ) : null}

              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  disabled={isBusy}
                  className="sr-only"
                  aria-label="Pilih file foto profil"
                />

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[var(--border-control)] bg-[var(--surface)] px-3.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-storefront)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Camera className="size-4" strokeWidth={1.75} />
                  <span>
                    {displayedAvatar ? "Ganti Foto" : "Pilih Foto"}
                  </span>
                </button>

                {pendingFile ? (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={clearPendingPhoto}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[var(--border-control)] bg-[var(--surface)] px-3.5 text-sm font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-storefront)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <RotateCcw className="size-4" strokeWidth={1.75} />
                    <span>Batal Pilih</span>
                  </button>
                ) : currentImage ? (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setConfirmDeletePhotoOpen(true)}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[var(--danger)]/40 bg-[var(--surface)] px-3.5 text-sm font-medium text-[var(--danger)] transition-colors hover:bg-[var(--danger-tint)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Trash2 className="size-4" strokeWidth={1.75} />
                    <span>Hapus Foto</span>
                  </button>
                ) : null}
              </div>

              {fieldErrors.photo ? (
                <p
                  role="alert"
                  className="flex items-center justify-center gap-1.5 text-xs font-medium text-[var(--danger)] sm:justify-start"
                >
                  <AlertCircle className="size-3.5 shrink-0" strokeWidth={1.75} />
                  <span>{fieldErrors.photo}</span>
                </p>
              ) : null}
            </div>
          </div>
        </div>

        {/* Error Banner Umum */}
        {formError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-[var(--danger)]/40 bg-[var(--danger-tint)] px-3.5 py-3 text-sm text-[var(--danger)]"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
            <span>{formError}</span>
          </div>
        ) : null}

        {/* Field Nama Lengkap */}
        <div className="space-y-1.5">
          <label
            htmlFor="profil-name"
            className="block text-sm font-medium text-[var(--text-primary)]"
          >
            Nama Lengkap
          </label>
          <input
            id="profil-name"
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={handleNameChange}
            onBlur={() =>
              setFieldErrors((prev) => ({ ...prev, name: validateName(name) }))
            }
            disabled={isBusy}
            maxLength={NAME_MAX_LENGTH}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={
              fieldErrors.name ? "profil-name-error" : undefined
            }
            placeholder="Masukkan nama lengkap Anda"
            className={`min-h-11 w-full rounded-lg border bg-[var(--surface)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-60 ${
              fieldErrors.name
                ? "border-[var(--danger)]"
                : "border-[var(--border-control)]"
            }`}
          />
          {fieldErrors.name ? (
            <p
              id="profil-name-error"
              role="alert"
              className="flex items-center gap-1.5 text-xs font-medium text-[var(--danger)]"
            >
              <AlertCircle className="size-3.5 shrink-0" strokeWidth={1.75} />
              <span>{fieldErrors.name}</span>
            </p>
          ) : null}
        </div>

        {/* Field Email (Read-Only) */}
        <div className="space-y-1.5">
          <label
            htmlFor="profil-email"
            className="block text-sm font-medium text-[var(--text-primary)]"
          >
            Email Akun
          </label>
          <input
            id="profil-email"
            type="email"
            value={user?.email ?? ""}
            readOnly
            disabled
            className="min-h-11 w-full cursor-not-allowed rounded-lg border border-[var(--border-warm)] bg-[var(--bg-storefront)] px-3.5 text-sm text-[var(--text-muted)]"
          />
          <p className="text-xs text-[var(--text-muted)]">
            Email yang terhubung dengan akun tidak dapat diubah.
          </p>
        </div>

        {/* Field Nomor HP / WhatsApp */}
        <div className="space-y-1.5">
          <label
            htmlFor="profil-phone"
            className="block text-sm font-medium text-[var(--text-primary)]"
          >
            Nomor HP / WhatsApp{" "}
            <span className="font-normal text-[var(--text-muted)]">
              (Opsional)
            </span>
          </label>
          <input
            id="profil-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={phone}
            onChange={handlePhoneChange}
            onBlur={() =>
              setFieldErrors((prev) => ({
                ...prev,
                phone: validatePhone(phone),
              }))
            }
            disabled={isBusy}
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={
              fieldErrors.phone ? "profil-phone-error" : "profil-phone-helper"
            }
            placeholder="Contoh: 081234567890"
            className={`min-h-11 w-full rounded-lg border bg-[var(--surface)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-60 ${
              fieldErrors.phone
                ? "border-[var(--danger)]"
                : "border-[var(--border-control)]"
            }`}
          />
          {fieldErrors.phone ? (
            <p
              id="profil-phone-error"
              role="alert"
              className="flex items-center gap-1.5 text-xs font-medium text-[var(--danger)]"
            >
              <AlertCircle className="size-3.5 shrink-0" strokeWidth={1.75} />
              <span>{fieldErrors.phone}</span>
            </p>
          ) : (
            <p
              id="profil-phone-helper"
              className="text-xs leading-relaxed text-[var(--text-muted)]"
            >
              Dipakai untuk mengisi otomatis kontak penerima saat Anda checkout.
            </p>
          )}
        </div>

        {/* Tombol Aksi */}
        <div className="flex flex-col-reverse gap-2.5 border-t border-[var(--border-warm)] pt-4 sm:flex-row sm:justify-end">
          {onCancel ? (
            <button
              type="button"
              disabled={isBusy}
              onClick={onCancel}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--border-control)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-storefront)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Batal
            </button>
          ) : null}

          <button
            type="submit"
            disabled={isBusy || !hasChanges}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-5 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? (
              <>
                <Loader2 className="size-4 animate-spin" strokeWidth={1.75} />
                <span>Menyimpan...</span>
              </>
            ) : (
              <span>Simpan Perubahan</span>
            )}
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmSaveOpen}
        onOpenChange={setConfirmSaveOpen}
        variant="confirm"
        title="Simpan perubahan profil?"
        description="Perubahan data profil Anda akan langsung disimpan dan diterapkan pada akun ini."
        confirmLabel="Ya, Simpan"
        cancelLabel="Batal"
        loadingLabel="Menyimpan..."
        isLoading={isSaving}
        onConfirm={handleConfirmSave}
      />

      <ConfirmDialog
        open={confirmDeletePhotoOpen}
        onOpenChange={setConfirmDeletePhotoOpen}
        variant="destructive"
        title="Hapus foto profil?"
        description="Foto profil Anda akan dihapus dan diganti kembali dengan inisial nama."
        confirmLabel="Ya, Hapus Foto"
        cancelLabel="Batal"
        loadingLabel="Menghapus..."
        isLoading={isDeletingPhoto}
        onConfirm={handleConfirmDeletePhoto}
      />
    </>
  );
}