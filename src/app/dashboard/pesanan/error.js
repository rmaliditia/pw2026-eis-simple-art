"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { TriangleAlert } from "lucide-react";

import { CONTROL } from "@/components/dashboard/orderUtils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function Error({ reset }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function cobaLagi() {
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <div className="py-4">
      <Card
        role="alert"
        className="mx-auto max-w-md items-center gap-3 border border-danger p-6 text-center"
      >
        <TriangleAlert
          className="size-10 text-danger"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <h2 className="text-lg font-semibold text-foreground">
          Pesanan gagal dimuat
        </h2>
        <p className="text-sm text-muted-foreground">
          Ada kendala saat mengambil data pesanan. Coba muat ulang sebentar
          lagi.
        </p>
        <Button
          type="button"
          className={cn(CONTROL, "px-4")}
          disabled={isPending}
          onClick={cobaLagi}
        >
          {isPending ? "Memuat ulang..." : "Coba Lagi"}
        </Button>
      </Card>
    </div>
  );
}
