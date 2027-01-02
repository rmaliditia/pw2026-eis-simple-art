import Link from "next/link";
import { RotateCcw, SearchX, ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CONTROL } from "./orderUtils";

export default function OrderEmptyState({
  adaFilter = false,
  resetHref = "/dashboard/pesanan",
}) {
  const Icon = adaFilter ? SearchX : ShoppingBag;

  return (
    <Card className="items-center gap-3 rounded-xl border border-border-warm bg-surface px-6 py-12 text-center shadow-none ring-0">
      <span
        aria-hidden="true"
        className="inline-flex size-12 items-center justify-center rounded-xl bg-admin text-primary"
      >
        <Icon size={24} strokeWidth={1.75} />
      </span>

      <div className="max-w-sm space-y-1">
        <h2 className="text-base font-semibold text-foreground">
          {adaFilter ? "Pesanan tidak ditemukan" : "Belum ada pesanan masuk"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {adaFilter
            ? "Tidak ada pesanan yang cocok dengan kata kunci atau filter yang dipilih."
            : "Pesanan baru dari pembeli akan otomatis tampil di halaman ini."}
        </p>
      </div>

      {adaFilter && (
        <Button
          variant="outline"
          className={cn(
            CONTROL,
            "mt-1 border-border-control bg-surface px-4 text-foreground hover:bg-admin hover:text-foreground",
          )}
          nativeButton={false}
          render={<Link href={resetHref} />}
        >
          <RotateCcw size={16} strokeWidth={1.75} aria-hidden="true" />
          Reset Filter
        </Button>
      )}
    </Card>
  );
}
