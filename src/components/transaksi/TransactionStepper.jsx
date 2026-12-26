import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

const TRANSACTION_STEPS = [
  { step: 1, label: "Keranjang", href: "/keranjang" },
  { step: 2, label: "Pengiriman", href: "/checkout" },
  { step: 3, label: "Pembayaran", href: "/checkout" },
  { step: 4, label: "Selesai", href: "/pesanan" },
];

export default function TransactionStepper({
  activeStep = 1,
  allowBackNavigation = activeStep < 4,
}) {
  return (
    <nav
      aria-label="Tahapan transaksi"
      className="w-full border-b border-border-warm bg-surface"
    >
      <div className="mx-auto max-w-6xl px-3 py-2 sm:px-6 lg:px-8">
        <ol className="grid grid-cols-4 items-start gap-1 sm:flex sm:items-center sm:justify-center sm:gap-2 md:gap-3">
          {TRANSACTION_STEPS.map((item, index) => {
            const isCompleted = item.step < activeStep;
            const isActive = item.step === activeStep;
            const isClickable = isCompleted && allowBackNavigation;

            const badgeClasses = isCompleted
              ? "bg-secondary text-secondary-foreground"
              : isActive
                ? "bg-primary text-primary-foreground"
                : "border border-border-control bg-surface text-muted-foreground";

            const labelClasses = isCompleted
              ? "text-secondary font-medium"
              : isActive
                ? "text-primary font-semibold"
                : "text-muted-foreground font-normal";

            const stepContent = (
              <>
                <span
                  aria-hidden="true"
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${badgeClasses}`}
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={2} />
                  ) : (
                    item.step
                  )}
                </span>
                <span
                  className={`text-center text-[11px] leading-tight sm:text-left sm:text-sm ${labelClasses}`}
                >
                  {item.label}
                </span>
              </>
            );

            return (
              <li
                key={item.step}
                aria-current={isActive ? "step" : undefined}
                className="relative flex min-w-0 items-center justify-center sm:justify-start"
              >
                {isClickable ? (
                  <Link
                    href={item.href}
                    className="group flex min-h-11 w-full flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 transition-colors hover:bg-storefront focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface sm:w-auto sm:flex-row sm:gap-2 sm:px-2.5"
                  >
                    {stepContent}
                  </Link>
                ) : (
                  <div className="flex min-h-11 w-full flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 sm:w-auto sm:flex-row sm:gap-2 sm:px-2.5">
                    {stepContent}
                  </div>
                )}

                {index < TRANSACTION_STEPS.length - 1 && (
                  <ArrowRight
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="pointer-events-none absolute top-3 -right-2 h-3 w-3 shrink-0 text-muted-foreground/75 sm:static sm:ml-1.5 sm:h-4 sm:w-4 sm:text-muted-foreground"
                  />
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
