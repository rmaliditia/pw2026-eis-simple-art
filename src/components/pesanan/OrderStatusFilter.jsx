"use client";

import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ORDER_FILTER_TABS } from "./pesananUtils";

export default function OrderStatusFilter({
  activeTab,
  onChangeTab,
  searchQuery,
  onChangeSearch,
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search
          aria-hidden="true"
          strokeWidth={1.75}
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          value={searchQuery}
          onChange={(e) => onChangeSearch?.(e.target.value)}
          placeholder="Cari kode pesanan, nama penerima, atau produk..."
          aria-label="Cari pesanan"
          className="min-h-11 rounded-lg border-border-control bg-surface pr-11 pl-10 text-sm text-foreground placeholder:text-muted-foreground"
        />
        {searchQuery ? (
          <button
            type="button"
            onClick={() => onChangeSearch?.("")}
            aria-label="Hapus pencarian"
            className="absolute top-1/2 right-0 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <X className="size-4" strokeWidth={1.75} />
          </button>
        ) : null}
      </div>

      <div
        role="tablist"
        aria-label="Filter status pesanan"
        className="flex items-center gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] scrollbar-none sm:flex-wrap [&::-webkit-scrollbar]:hidden"
      >
        {ORDER_FILTER_TABS.map((tab) => {
          const isActive = activeTab === tab.key;

          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChangeTab?.(tab.key)}
              className={cn(
                "inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-storefront",
                isActive
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border-control bg-surface text-foreground hover:bg-storefront",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
