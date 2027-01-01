export default function PesananLoading() {
  return (
    <div className="min-h-full bg-storefront pb-10 md:pb-12">
      <div className="border-b border-border-warm bg-surface">
        <div className="mx-auto max-w-4xl space-y-2 px-4 py-4 sm:px-6 lg:px-8">
          <div className="h-7 w-40 animate-pulse rounded-lg bg-border-warm/70" />
          <div className="h-4 w-72 max-w-full animate-pulse rounded bg-border-warm/50" />
        </div>
        <div className="border-t border-border-warm px-4 py-3">
          <div className="mx-auto h-8 max-w-4xl animate-pulse rounded-lg bg-border-warm/60" />
        </div>
      </div>

      <div className="mx-auto flex max-w-4xl flex-col gap-4 px-4 py-5 sm:px-6 lg:px-8">
        <div className="h-11 w-full animate-pulse rounded-lg bg-border-warm/60" />

        <div className="flex gap-2 overflow-hidden">
          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="h-11 w-28 shrink-0 animate-pulse rounded-full bg-border-warm/70"
            />
          ))}
        </div>

        {[1, 2].map((card) => (
          <div
            key={card}
            className="flex flex-col gap-4 rounded-xl border border-border-warm bg-surface p-4 sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="h-4 w-36 animate-pulse rounded bg-border-warm/80" />
                <div className="h-3 w-24 animate-pulse rounded bg-border-warm/60" />
              </div>
              <div className="h-6 w-28 animate-pulse rounded-full bg-border-warm/70" />
            </div>
            <div className="h-14 w-full animate-pulse rounded-lg bg-border-warm/50" />
            <div className="flex items-center gap-3 border-t border-border-warm pt-3">
              <div className="size-14 shrink-0 animate-pulse rounded-lg bg-border-warm/70" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-48 max-w-full animate-pulse rounded bg-border-warm/80" />
                <div className="h-3 w-32 animate-pulse rounded bg-border-warm/60" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
