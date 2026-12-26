"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Search, ShoppingBag, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const BASE_NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/katalog", label: "Katalog" },
  { href: "/tentang", label: "Tentang" },
];

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]";

function isLinkActive(pathname, href) {
  if (href === "/") return pathname === "/";
  if (href === "/katalog") {
    return pathname === "/katalog" || pathname.startsWith("/produk");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function CartBadge({ count }) {
  if (count <= 0) return null;

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -top-0.5 -right-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--primary)] px-1 text-[10px] leading-none font-bold text-white tabular-nums ring-2 ring-[var(--surface)]"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

export default function PublicNavbar({
  isLoggedIn = false,
  isAdminUser = false,
  userName = null,
  cartCount = 0,
  showMobileCart,
}) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  if (
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/masuk") ||
    pathname === "/keranjang" ||
    pathname.startsWith("/keranjang/") ||
    pathname === "/checkout" ||
    pathname.startsWith("/checkout/")
  ) {
    return null;
  }

  const safeCartCount =
    isLoggedIn && Number.isFinite(cartCount) && cartCount > 0
      ? Math.floor(cartCount)
      : 0;

  const cartAriaLabel =
    safeCartCount > 0
      ? `Keranjang belanja, ${safeCartCount} item`
      : "Keranjang belanja";

  const displayName = userName?.trim()
    ? userName.trim().split(/\s+/)[0]
    : "Akun";

  const navLinks = isLoggedIn
    ? [...BASE_NAV_LINKS, { href: "/pesanan", label: "Pesanan" }]
    : BASE_NAV_LINKS;

  const shouldShowMobileCart =
    typeof showMobileCart === "boolean"
      ? showMobileCart
      : pathname.startsWith("/produk");

  function handleSearchSubmit(event) {
    event.preventDefault();
    const trimmed = keyword.trim();
    setIsMobileSearchOpen(false);

    if (trimmed) {
      router.push(`/katalog?cari=${encodeURIComponent(trimmed)}`);
      return;
    }

    router.push("/katalog");
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border-warm)] bg-[var(--surface)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className={`inline-flex min-h-11 shrink-0 items-center rounded-lg px-1 text-lg font-semibold tracking-tight text-[var(--text-primary)] transition-colors hover:text-[var(--primary)] md:text-xl ${FOCUS_RING}`}
        >
          Ei&apos;s Simple Art
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 md:flex lg:gap-2"
        >
          {navLinks.map((item) => {
            const active = isLinkActive(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative inline-flex min-h-11 items-center rounded-lg px-3 text-sm transition-colors ${FOCUS_RING} ${
                  active
                    ? "font-semibold text-[var(--primary)] after:absolute after:right-3 after:bottom-1.5 after:left-3 after:h-0.5 after:rounded-full after:bg-[var(--primary)]"
                    : "font-medium text-[var(--text-muted)] hover:bg-[var(--bg-storefront)] hover:text-[var(--text-primary)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <form
          role="search"
          onSubmit={handleSearchSubmit}
          className="hidden max-w-xs flex-1 items-center md:flex lg:max-w-sm"
        >
          <div className="relative w-full">
            <Search
              aria-hidden="true"
              strokeWidth={1.75}
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <Input
              type="search"
              name="cari"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="Cari amigurumi, dompet rajut, atau benang..."
              aria-label="Cari produk rajutan"
              className={`min-h-11 w-full rounded-lg border-[var(--border-control)] bg-[var(--bg-storefront)] pr-3 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] ${FOCUS_RING}`}
            />
          </div>
        </form>

        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <Button
            variant="ghost"
            size="icon"
            render={<Link href="/keranjang" />}
            nativeButton={false}
            aria-label={cartAriaLabel}
            className={`relative min-h-11 min-w-11 rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-storefront)] hover:text-[var(--primary)] ${FOCUS_RING}`}
          >
            <ShoppingBag
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-5"
            />
            <CartBadge count={safeCartCount} />
          </Button>

          {isLoggedIn ? (
            <>
              {isAdminUser && (
                <Button
                  variant="outline"
                  render={<Link href="/dashboard" />}
                  nativeButton={false}
                  className={`min-h-11 gap-2 rounded-lg border-[var(--border-control)] bg-[var(--surface)] px-3.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-storefront)] hover:text-[var(--primary)] ${FOCUS_RING}`}
                >
                  <LayoutDashboard
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="size-4"
                  />
                  <span>Dashboard</span>
                </Button>
              )}

              <Button
                variant="outline"
                render={<Link href="/profil" />}
                nativeButton={false}
                aria-label={`Profil akun ${displayName}`}
                className={`min-h-11 gap-2 rounded-lg border-[var(--border-control)] bg-[var(--surface)] px-3.5 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-storefront)] hover:text-[var(--primary)] ${FOCUS_RING}`}
              >
                <User
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-4"
                />
                <span className="max-w-24 truncate">{displayName}</span>
              </Button>
            </>
          ) : (
            <Button
              render={<Link href="/masuk" />}
              nativeButton={false}
              className={`min-h-11 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-white hover:bg-[var(--primary-hover)] ${FOCUS_RING}`}
            >
              Masuk
            </Button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1 md:hidden">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileSearchOpen((prev) => !prev)}
            aria-label={
              isMobileSearchOpen
                ? "Tutup pencarian produk"
                : "Buka pencarian produk"
            }
            aria-expanded={isMobileSearchOpen}
            aria-controls="mobile-navbar-search"
            className={`min-h-11 min-w-11 rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-storefront)] hover:text-[var(--primary)] ${FOCUS_RING}`}
          >
            {isMobileSearchOpen ? (
              <X aria-hidden="true" strokeWidth={1.75} className="size-5" />
            ) : (
              <Search
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-5"
              />
            )}
          </Button>

          {shouldShowMobileCart && (
            <Button
              variant="ghost"
              size="icon"
              render={<Link href="/keranjang" />}
              nativeButton={false}
              aria-label={cartAriaLabel}
              className={`relative min-h-11 min-w-11 rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-storefront)] hover:text-[var(--primary)] ${FOCUS_RING}`}
            >
              <ShoppingBag
                aria-hidden="true"
                strokeWidth={1.75}
                className="size-5"
              />
              <CartBadge count={safeCartCount} />
            </Button>
          )}
        </div>
      </div>

      {isMobileSearchOpen && (
        <div
          id="mobile-navbar-search"
          className="border-t border-[var(--border-warm)] bg-[var(--surface)] px-4 py-3 md:hidden"
        >
          <form
            role="search"
            onSubmit={handleSearchSubmit}
            className="flex items-center gap-2"
          >
            <div className="relative flex-1">
              <Search
                aria-hidden="true"
                strokeWidth={1.75}
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <Input
                type="search"
                name="cari"
                autoFocus
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Cari produk rajutan..."
                aria-label="Cari produk rajutan"
                className={`min-h-11 w-full rounded-lg border-[var(--border-control)] bg-[var(--bg-storefront)] pr-3 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] ${FOCUS_RING}`}
              />
            </div>
            <Button
              type="submit"
              className={`min-h-11 shrink-0 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-white hover:bg-[var(--primary-hover)] ${FOCUS_RING}`}
            >
              Cari
            </Button>
          </form>
        </div>
      )}
    </header>
  );
}
