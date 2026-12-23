"use client";

import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DashboardError({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-xl border border-(--danger) bg-(--surface) p-6 text-center"
    >
      <TriangleAlert
        size={40}
        strokeWidth={1.75}
        aria-hidden="true"
        className="text-(--danger)"
      />
      <h2 className="text-base font-semibold">Dashboard gagal dimuat</h2>
      <p className="text-sm text-(--text-muted)">
        Data toko sedang tidak bisa diambil. Silakan coba beberapa saat lagi.
      </p>
      <Button
        type="button"
        onClick={() => retry()}
        className="min-h-11 bg-(--primary) px-4 text-white hover:bg-(--primary-hover)"
      >
        Coba Lagi
      </Button>
    </div>
  );
}