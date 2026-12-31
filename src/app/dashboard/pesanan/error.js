"use client";

import { Button } from "@/components/ui/button";

export default function DashboardPesananError({ reset }) {
  return (
    <section className="rounded-xl border border-danger bg-surface p-6 text-center">
      <h2 className="text-base font-semibold text-danger">Halaman pesanan belum dapat dimuat</h2>
      <p className="mt-2 text-sm text-(--text-muted)">Terjadi kendala saat menyiapkan tampilan manajemen pesanan. Silakan coba muat ulang.</p>
      <div className="mt-4 flex justify-center">
        <Button type="button" onClick={reset} className="min-h-11 bg-primary text-white hover:bg-primary-hover">
          Coba Lagi
        </Button>
      </div>
    </section>
  );
}