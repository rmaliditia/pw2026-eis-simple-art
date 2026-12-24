// src/app/masuk/loading.js
import { Card, CardContent } from "@/components/ui/card";

export default function MasukLoading() {
  return (
    <div
      role="status"
      aria-label="Memuat halaman masuk"
      className="flex min-h-dvh w-full flex-col bg-storefront text-(--text-primary)"
    >
      <span className="sr-only">Memuat halaman masuk...</span>

      <header
        aria-hidden="true"
        className="w-full border-b border-border-warm bg-surface"
      >
        <div className="mx-auto grid w-full max-w-5xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <div className="h-11 w-24 animate-pulse justify-self-start rounded-lg bg-border-warm/70" />
          <div className="h-6 w-32 animate-pulse rounded-lg bg-border-warm/70" />
          <div />
        </div>
      </header>

      <main
        aria-hidden="true"
        className="flex flex-1 flex-col justify-center px-4 py-6 sm:px-6 sm:py-10 lg:px-8"
      >
        <Card className="mx-auto w-full max-w-md rounded-xl border border-border-warm bg-surface py-0 shadow-none">
          <CardContent className="flex flex-col gap-5 p-5 sm:p-6">
            <div className="flex flex-col items-center gap-2">
              <div className="h-7 w-40 animate-pulse rounded-lg bg-border-warm/70" />
              <div className="h-10 w-full animate-pulse rounded-lg bg-border-warm/70" />
            </div>

            <div className="grid grid-cols-2 gap-1 rounded-lg border border-border-warm bg-storefront p-1">
              <div className="h-11 animate-pulse rounded-lg bg-border-warm/70" />
              <div className="h-11 animate-pulse rounded-lg bg-border-warm/50" />
            </div>

            <div className="flex flex-col gap-4">
              <div className="h-12 w-full animate-pulse rounded-lg bg-border-warm/70" />

              <div className="relative flex items-center justify-center py-1">
                <span className="absolute inset-x-0 border-t border-border-warm" />
                <div className="relative h-4 w-28 animate-pulse rounded-sm bg-surface" />
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <div className="h-4 w-14 animate-pulse rounded-sm bg-border-warm/70" />
                  <div className="h-11 w-full animate-pulse rounded-lg bg-border-warm/70" />
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="h-4 w-20 animate-pulse rounded-sm bg-border-warm/70" />
                  <div className="h-11 w-full animate-pulse rounded-lg bg-border-warm/70" />
                </div>

                <div className="mt-1 h-12 w-full animate-pulse rounded-lg bg-border-warm/70" />
              </div>
            </div>

            <div className="mx-auto h-5 w-48 animate-pulse rounded-sm bg-border-warm/70" />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}