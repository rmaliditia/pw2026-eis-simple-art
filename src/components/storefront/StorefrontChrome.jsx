"use client";

import { usePathname } from "next/navigation";
import PublicNavbar from "./PublicNavbar";
import BottomNav, { shouldHideBottomNav } from "./BottomNav";

const EXCLUDED_SHELL_PREFIXES = ["/dashboard", "/masuk"];

// Halaman transaksi memakai header fokus sendiri: tanpa navbar dan footer
const FOCUS_PREFIXES = ["/keranjang", "/checkout"];

function isExcludedShellRoute(pathname = "/") {
  return EXCLUDED_SHELL_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export default function StorefrontChrome({
  isLoggedIn = false,
  isAdminUser = false,
  userName = null,
  cartCount = 0,
  activeOrderCount = 0,
  footer,
  children,
}) {
  const pathname = usePathname() || "/";

  const isCartPage =
    pathname === "/keranjang" || pathname.startsWith("/keranjang/");
  const isFocusPage = FOCUS_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (isExcludedShellRoute(pathname)) {
    return <>{children}</>;
  }

  const hideBottomNav = shouldHideBottomNav(pathname);
  const showMobileCart =
    pathname === "/produk" || pathname.startsWith("/produk/");

  return (
    <div
      className={`flex min-h-dvh flex-col bg-[var(--bg-storefront)] text-[var(--text-primary)] ${
        hideBottomNav
          ? ""
          : "pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0"
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-lg focus:bg-[var(--primary)] focus:px-4 focus:text-sm focus:font-semibold focus:text-white focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)] focus:ring-offset-2 focus:ring-offset-[var(--surface)]"
      >
        Lewati ke konten utama
      </a>

      <PublicNavbar
        isLoggedIn={isLoggedIn}
        isAdminUser={isAdminUser}
        userName={userName}
        cartCount={cartCount}
        showMobileCart={showMobileCart}
      />

      <main
        id="main-content"
        className={
          isCartPage
            ? "flex-1 pb-[calc(8.5rem+env(safe-area-inset-bottom))] lg:pb-0"
            : "flex-1"
        }
      >
        {children}
      </main>

      {!isFocusPage && footer}

      {!hideBottomNav && (
        <BottomNav
          isLoggedIn={isLoggedIn}
          cartCount={cartCount}
          activeOrderCount={activeOrderCount}
        />
      )}
    </div>
  );
}
