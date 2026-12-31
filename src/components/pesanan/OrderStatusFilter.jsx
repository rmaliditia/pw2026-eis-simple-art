"use client";

import { cn } from "@/lib/utils";
import { ORDER_FILTER_TABS } from "./pesananUtils";

export default function OrderStatusFilter({ activeTab, onChangeTab }) {
  return (
    <div
      role="tablist"
      aria-label="Filter status pesanan"
      className="flex items-center gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {ORDER_FILTER_TABS.map((tab) => {
        const isActive = activeTab === tab.key;

        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChangeTab(tab.key)}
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
  );
}
