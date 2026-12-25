import Link from "next/link";
import { Check } from "lucide-react";

const STEPS = [
  { step: 1, label: "1. Keranjang", href: "/keranjang" },
  { step: 2, label: "2. Checkout & Bayar", href: "/checkout" },
  { step: 3, label: "3. Status Pesanan", href: "/pesanan" },
];

export default function TransactionStepper({ activeStep = 1 }) {
  return (
    <nav
      aria-label="Tahapan transaksi"
      className="border-t border-border-warm bg-storefront"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-1">
        {STEPS.map((item, index) => {
          const isCompleted = item.step < activeStep;
          const isActive = item.step === activeStep;

          return (
            <div key={item.step} className="contents">
              {isCompleted ? (
                <Link
                  href={item.href}
                  className="min-h-11 inline-flex items-center gap-1 rounded-lg px-1 text-xs font-medium text-secondary hover:underline whitespace-nowrap"
                >
                  <Check
                    className="size-3.5 shrink-0"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </Link>
              ) : isActive ? (
                <span
                  aria-current="step"
                  className="min-h-11 inline-flex items-center px-1 text-xs font-semibold text-primary whitespace-nowrap"
                >
                  {item.label}
                </span>
              ) : (
                <span className="min-h-11 inline-flex items-center px-1 text-xs font-medium text-muted-foreground whitespace-nowrap">
                  {item.label}
                </span>
              )}

              {index < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="text-xs text-muted-foreground shrink-0"
                >
                  →
                </span>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
