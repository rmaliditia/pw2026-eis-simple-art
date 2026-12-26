"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Package, ShoppingBag, User } from "lucide-react";

const HIDDEN_PREFIXES = [
  "/produk",
  "/keranjang",
  "/checkout",
  "/masuk",
  "/dashboard",
];

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-inset";

export function shouldHideBottomNav(pathname = "/") {
  return HIDDEN_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function normalizeCount(isLoggedIn, value) {
  if (!isLoggedIn || !Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return Math.floor(value);
}

function isTabActive(pathname, key) {
  if (key === "beranda") return pathname === "/";
  if (key === "katalog") {
    return pathname === "/katalog" || pathname.startsWith("/katalog/");
  }
  if (key === "keranjang") {
    return pathname === "/keranjang" || pathname.startsWith("/keranjang/");
  }
  if (key === "pesanan") {
    return pathname === "/pesanan" || pathname.startsWith("/pesanan/");
  }
  if (key === "akun") {
    return pathname === "/profil" || pathname.startsWith("/profil/");
  }
  return false;
}

function NavBadge({ count }) {
  if (count <= 0) return null;

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -top-1.5 -right-2.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--primary)] px-1 text-[10px] leading-none font-bold text-white tabular-nums ring-2 ring-[var(--surface)]"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

export default function BottomNav({
  isLoggedIn = false,
  cartCount = 0,
  activeOrderCount = 0,
}) {
  const pathname = usePathname() || "/";

  if (shouldHideBottomNav(pathname)) {
    return null;
  }

  const safeCartCount = normalizeCount(isLoggedIn, cartCount);
  const safeOrderCount = normalizeCount(isLoggedIn, activeOrderCount);

  const tabs = [
    {
      key: "beranda",
      href: "/",
      label: "Beranda",
      icon: Home,
      badgeCount: 0,
      ariaLabel: "Beranda",
    },
    {
      key: "katalog",
      href: "/katalog",
      label: "Katalog",
      icon: LayoutGrid,
      badgeCount: 0,
      ariaLabel: "Katalog produk",
    },
    {
      key: "keranjang",
      href: "/keranjang",
      label: "Keranjang",
      icon: ShoppingBag,
      badgeCount: safeCartCount,
      ariaLabel:
        safeCartCount > 0
          ? `Keranjang belanja, ${safeCartCount} item`
          : "Keranjang belanja",
    },
    {
      key: "pesanan",
      href: "/pesanan",
      label: "Pesanan",
      icon: Package,
      badgeCount: safeOrderCount,
      ariaLabel:
        safeOrderCount > 0
          ? `Pesanan saya, ${safeOrderCount} pesanan aktif`
          : "Pesanan saya",
    },
    {
      key: "akun",
      href: isLoggedIn ? "/profil" : "/masuk",
      label: "Akun",
      icon: User,
      badgeCount: 0,
      ariaLabel: isLoggedIn ? "Akun dan profil saya" : "Masuk ke akun",
    },
  ];

  return (
    <nav
      aria-label="Navigasi bawah"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-warm)] bg-[var(--surface)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm md:hidden"
    >
      <ul className="mx-auto grid h-16 max-w-lg grid-cols-5 items-stretch px-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isTabActive(pathname, tab.key);

          return (
            <li key={tab.key} className="flex">
              <Link
                href={tab.href}
                aria-label={tab.ariaLabel}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-11 min-w-11 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 transition-colors ${FOCUS_RING} ${
                  active
                    ? "text-[var(--primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-1/2 h-[3px] w-6 -translate-x-1/2 rounded-full bg-[var(--primary)]"
                  />
                )}

                <span className="relative inline-flex items-center justify-center">
                  <Icon
                    aria-hidden="true"
                    strokeWidth={active ? 2.25 : 1.75}
                    className="size-6"
                  />
                  <NavBadge count={tab.badgeCount} />
                </span>

                <span
                  className={`max-w-full truncate text-[11px] leading-none whitespace-nowrap ${
                    active ? "font-semibold" : "font-medium"
                  }`}
                >
                  {tab.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
