"use client";

import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Konfirmasi",
  cancelLabel = "Batal",
  loadingLabel = "Memproses...",
  variant = "confirm",
  isLoading = false,
  onConfirm,
}) {
  const isDestructive = variant === "destructive";

  function handleOpenChange(nextOpen) {
    if (isLoading) return;
    onOpenChange?.(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="z-[60] w-full max-w-[calc(100%-2rem)] gap-5 rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 text-[var(--text-primary)] shadow-[0_8px_24px_rgba(45,42,38,0.10)] ring-0 sm:max-w-md"
      >
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:text-left">
          <div
            aria-hidden="true"
            className={
              isDestructive
                ? "flex size-12 shrink-0 items-center justify-center rounded-full bg-[var(--danger-tint)] text-[var(--danger)]"
                : "flex size-12 shrink-0 items-center justify-center rounded-full bg-[var(--secondary-tint)] text-[var(--secondary)]"
            }
          >
            {isDestructive ? (
              <AlertTriangle className="size-6" strokeWidth={1.75} />
            ) : (
              <CheckCircle2 className="size-6" strokeWidth={1.75} />
            )}
          </div>

          <DialogHeader className="min-w-0 flex-1 gap-1.5">
            <DialogTitle className="text-base font-semibold leading-snug text-[var(--text-primary)]">
              {title}
            </DialogTitle>
            {description ? (
              <DialogDescription className="text-sm leading-relaxed text-[var(--text-muted)]">
                {description}
              </DialogDescription>
            ) : null}
          </DialogHeader>
        </div>

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => handleOpenChange(false)}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--border-control)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-storefront)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={() => onConfirm?.()}
            className={
              isDestructive
                ? "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--danger)] px-4 text-sm font-medium text-white transition-colors hover:bg-[#962B2B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-60"
                : "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-60"
            }
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" strokeWidth={1.75} />
                <span>{loadingLabel}</span>
              </>
            ) : (
              <span>{confirmLabel}</span>
            )}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
