"use client";

import { useEffect } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

export default function ProfileToast({
  toast,
  onClose,
  hasBottomNav = true,
  durationMs = 4500,
}) {
  useEffect(() => {
    if (!toast?.message) return undefined;

    const timer = setTimeout(() => {
      onClose?.();
    }, durationMs);

    return () => clearTimeout(timer);
  }, [toast, onClose, durationMs]);

  if (!toast?.message) return null;

  const isError = toast.type === "error";
  const positionClass = hasBottomNav
    ? "bottom-20 inset-x-4 md:inset-x-auto md:bottom-6 md:right-6"
    : "bottom-6 inset-x-4 md:inset-x-auto md:bottom-6 md:right-6";

  return (
    <div
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
      className={`fixed z-50 flex items-center gap-3 rounded-xl border bg-[var(--surface)] py-2 pr-2 pl-3.5 text-sm text-[var(--text-primary)] shadow-[0_8px_24px_rgba(45,42,38,0.12)] md:w-full md:max-w-sm ${positionClass} ${
        isError ? "border-[var(--danger)]/40" : "border-[var(--secondary)]/40"
      }`}
    >
      <span
        aria-hidden="true"
        className={
          isError
            ? "flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--danger-tint)] text-[var(--danger)]"
            : "flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--secondary-tint)] text-[var(--secondary)]"
        }
      >
        {isError ? (
          <AlertCircle className="size-4" strokeWidth={1.75} />
        ) : (
          <CheckCircle2 className="size-4" strokeWidth={1.75} />
        )}
      </span>

      <p className="min-w-0 flex-1 leading-snug text-[var(--text-primary)]">
        {toast.message}
      </p>

      <button
        type="button"
        onClick={() => onClose?.()}
        aria-label="Tutup notifikasi"
        className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-storefront)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
      >
        <X className="size-4" strokeWidth={1.75} />
      </button>
    </div>
  );
}
