"use client";

import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
  retry,
  unstable_retry,
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-xl border border-danger bg-surface p-6 text-center"
    >
      <TriangleAlert
        size={40}
        strokeWidth={1.75}
        aria-hidden="true"
        className="text-danger"
      />
      <h2 className="text-base font-semibold text-foreground">
        Dashboard gagal dimuat
      </h2>
      <p className="text-sm text-muted-foreground">
        Data toko sedang tidak bisa diambil. Silakan coba beberapa saat lagi.
      </p>
      <Button
        type="button"
        onClick={() => (retry ?? unstable_retry ?? reset)?.()}
        className="h-auto min-h-11 bg-primary px-4 text-primary-foreground hover:bg-primary-hover focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
      >
        Coba Lagi
      </Button>
    </div>
  );
}
