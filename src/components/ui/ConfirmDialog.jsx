"use client";

import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const FOCUS_RING =
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

export default function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  error = "",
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
    <Dialog
      open={open}
      disablePointerDismissal={isLoading}
      onOpenChange={handleOpenChange}
    >
      <DialogContent
        showCloseButton={false}
        className="z-[60] max-h-[90dvh] w-full max-w-[calc(100%-2rem)] gap-5 overflow-y-auto rounded-xl border border-border-warm bg-surface p-6 text-foreground shadow-sheet ring-0 sm:max-w-md"
      >
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:text-left">
          <div
            aria-hidden="true"
            className={cn(
              "flex size-12 shrink-0 items-center justify-center rounded-full",
              isDestructive
                ? "bg-danger-tint text-danger"
                : "bg-secondary-tint text-secondary",
            )}
          >
            {isDestructive ? (
              <AlertTriangle className="size-6" strokeWidth={1.75} />
            ) : (
              <CheckCircle2 className="size-6" strokeWidth={1.75} />
            )}
          </div>

          <DialogHeader className="min-w-0 flex-1 gap-1.5">
            <DialogTitle className="text-base leading-snug font-semibold break-words text-foreground">
              {title}
            </DialogTitle>
            {description ? (
              <DialogDescription className="text-sm leading-relaxed break-words whitespace-pre-line text-muted-foreground">
                {description}
              </DialogDescription>
            ) : null}
          </DialogHeader>
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-lg bg-danger-tint p-3 text-sm break-words text-danger"
          >
            {error}
          </p>
        ) : null}

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => handleOpenChange(false)}
            className={cn(
              "inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border-control bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-admin disabled:cursor-not-allowed disabled:opacity-60",
              FOCUS_RING,
            )}
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={() => onConfirm?.()}
            className={cn(
              "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60",
              isDestructive
                ? "bg-danger hover:bg-[color-mix(in_srgb,var(--danger),var(--foreground)_15%)]"
                : "bg-primary hover:bg-primary-hover",
              FOCUS_RING,
            )}
          >
            {isLoading ? (
              <>
                <Loader2
                  className="size-4 animate-spin"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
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