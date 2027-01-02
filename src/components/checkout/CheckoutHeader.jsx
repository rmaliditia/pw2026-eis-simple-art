"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import TransactionStepper from "@/components/transaksi/TransactionStepper";

export default function CheckoutHeader({ activeStep = 2 }) {
  return (
    <>
      <header className="sticky top-0 z-30 w-full border-b border-border-warm bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6 lg:px-8">
          <Button
            render={<Link href="/keranjang" />}
            nativeButton={false}
            variant="ghost"
            size="icon"
            aria-label="Kembali ke keranjang belanja"
            className="min-h-11 min-w-11 shrink-0 rounded-lg text-foreground hover:bg-storefront focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <ArrowLeft
              className="h-5 w-5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Button>

          <h1 className="text-lg font-semibold text-foreground sm:text-xl">
            Checkout
          </h1>
        </div>
      </header>

      <TransactionStepper activeStep={activeStep} />
    </>
  );
}
