"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, ImageOff, Loader2, Search, Tag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

const MAX_CARI_LENGTH = 100;
const DEBOUNCE_MS = 250;

const POPULAR_SEARCHES = [
  "Amigurumi",
  "Gantungan Kunci",
  "Dompet",
  "Benang T-shirt",
];

const EMPTY_SUGGESTIONS = { kategori: [], produk: [] };

const INITIAL_FETCH_STATE = {
  keyword: "",
  suggestions: EMPTY_SUGGESTIONS,
  errorMessage: "",
};

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]";

function buildSearchUrl(nextCari, isCatalogPage, searchParamsString) {
  const params = isCatalogPage
    ? new URLSearchParams(searchParamsString)
    : new URLSearchParams();
  params.delete("page");

  if (nextCari) {
    params.set("cari", nextCari);
  } else {
    params.delete("cari");
  }

  const qs = params.toString();
  return qs ? `/katalog?${qs}` : "/katalog";
}

function buildKategoriUrl(slug, isCatalogPage, searchParamsString) {
  const params = isCatalogPage
    ? new URLSearchParams(searchParamsString)
    : new URLSearchParams();
  params.delete("page");
  params.delete("cari");
  params.set("kategori", slug);
  return `/katalog?${params.toString()}`;
}

export default function SearchSuggestions({
  initialQuery = "",
  variant = "page",
  autoFocus = false,
  onNavigate,
  placeholder = "Cari amigurumi, dompet rajut, atau benang...",
  className,
}) {
  const router = useRouter();
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();
  const listboxId = useId();
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const isNavbar = variant === "navbar";
  const isCatalogPage = pathname === "/katalog";
  const searchParamsString = searchParams.toString();
  const urlCari = isCatalogPage ? searchParams.get("cari") || "" : "";
  const syncedQuery = isNavbar ? urlCari : initialQuery;

  const [queryDraft, setQueryDraft] = useState({
    base: syncedQuery,
    value: syncedQuery,
  });
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [fetchState, setFetchState] = useState(INITIAL_FETCH_STATE);

  const query =
    queryDraft.base === syncedQuery ? queryDraft.value : syncedQuery;
  const trimmedQuery = query.trim().replace(/\s+/g, " ");
  const hasKeyword = trimmedQuery.length > 0;

  const isCurrentKeywordResolved =
    hasKeyword && fetchState.keyword === trimmedQuery;
  const suggestions = isCurrentKeywordResolved
    ? fetchState.suggestions
    : EMPTY_SUGGESTIONS;
  const errorMessage = isCurrentKeywordResolved ? fetchState.errorMessage : "";
  const isLoading = hasKeyword && !isCurrentKeywordResolved;

  function updateQuery(nextValue) {
    setQueryDraft({ base: syncedQuery, value: nextValue });
  }

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    function handlePointerDown(event) {
      if (!containerRef.current?.contains(event.target)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  useEffect(() => {
    if (!hasKeyword) return;

    const controller = new AbortController();

    const timerId = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/produk/suggestions?cari=${encodeURIComponent(trimmedQuery)}`,
          { signal: controller.signal },
        );

        const payload = await res.json().catch(() => null);
        if (!res.ok) {
          throw new Error(
            payload?.error || "Saran pencarian belum dapat dimuat.",
          );
        }

        if (controller.signal.aborted) return;

        setFetchState({
          keyword: trimmedQuery,
          suggestions: {
            kategori: Array.isArray(payload?.data?.kategori)
              ? payload.data.kategori
              : [],
            produk: Array.isArray(payload?.data?.produk)
              ? payload.data.produk.slice(0, 5)
              : [],
          },
          errorMessage: "",
        });
      } catch (error) {
        if (error?.name === "AbortError" || controller.signal.aborted) return;
        setFetchState({
          keyword: trimmedQuery,
          suggestions: EMPTY_SUGGESTIONS,
          errorMessage:
            "Saran pencarian gagal dimuat. Tekan Enter untuk mencari.",
        });
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timerId);
      controller.abort();
    };
  }, [hasKeyword, trimmedQuery]);

  const flatItems = useMemo(() => {
    if (!hasKeyword) {
      return POPULAR_SEARCHES.map((label, idx) => ({
        key: `popular-${idx}`,
        type: "popular",
        label,
        href: buildSearchUrl(label, isCatalogPage, searchParamsString),
      }));
    }

    const items = [];
    suggestions.kategori.forEach((kat) => {
      items.push({
        key: `kategori-${kat.id}`,
        type: "kategori",
        label: kat.nama,
        href: buildKategoriUrl(kat.slug, isCatalogPage, searchParamsString),
      });
    });

    suggestions.produk.forEach((prod) => {
      items.push({
        key: `produk-${prod.id}`,
        type: "produk",
        label: prod.nama,
        href: `/produk/${prod.slug}`,
      });
    });

    items.push({
      key: "lihat-semua",
      type: "all",
      label: trimmedQuery,
      href: buildSearchUrl(trimmedQuery, isCatalogPage, searchParamsString),
    });

    return items;
  }, [
    hasKeyword,
    suggestions,
    trimmedQuery,
    searchParamsString,
    isCatalogPage,
  ]);

  const activeItem =
    isOpen && activeIndex >= 0 && activeIndex < flatItems.length
      ? flatItems[activeIndex]
      : null;

  function closeSuggestions() {
    setIsOpen(false);
    setActiveIndex(-1);
  }

  function navigateToItem(item) {
    if (item.type === "popular") updateQuery(item.label);
    if (item.type === "kategori") updateQuery("");
    closeSuggestions();
    onNavigate?.();
    router.push(item.href);
  }

  function handleSubmit(event) {
    event.preventDefault();
    closeSuggestions();
    onNavigate?.();
    router.push(
      buildSearchUrl(trimmedQuery, isCatalogPage, searchParamsString),
    );
  }

  function handleClear() {
    updateQuery("");
    setFetchState(INITIAL_FETCH_STATE);
    setActiveIndex(-1);
    if (isCatalogPage && searchParams.get("cari")) {
      router.push(buildSearchUrl("", isCatalogPage, searchParamsString));
    }
    inputRef.current?.focus();
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!isOpen) setIsOpen(true);
      if (flatItems.length > 0) {
        setActiveIndex((prev) => (prev + 1) % flatItems.length);
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) setIsOpen(true);
      if (flatItems.length > 0) {
        setActiveIndex((prev) => (prev <= 0 ? flatItems.length - 1 : prev - 1));
      }
      return;
    }

    if (event.key === "Escape") {
      if (isOpen) {
        event.preventDefault();
        closeSuggestions();
      }
      return;
    }

    if (event.key === "Enter" && activeItem) {
      event.preventDefault();
      navigateToItem(activeItem);
    }
  }

  function handleContainerBlur(event) {
    if (!containerRef.current?.contains(event.relatedTarget)) {
      closeSuggestions();
    }
  }

  const kategoriCount = suggestions.kategori.length;
  const produkCount = suggestions.produk.length;
  const allOptionIndex = kategoriCount + produkCount;
  const hasAnySuggestion = kategoriCount > 0 || produkCount > 0;

  return (
    <div
      ref={containerRef}
      onBlur={handleContainerBlur}
      className={cn("relative w-full", className)}
    >
      <form role="search" onSubmit={handleSubmit} className="relative">
        <Search
          aria-hidden="true"
          strokeWidth={1.75}
          className={cn(
            "pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted-foreground",
            isNavbar ? "size-4" : "size-5",
          )}
        />

        <Input
          ref={inputRef}
          type="text"
          name="cari"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          maxLength={MAX_CARI_LENGTH}
          value={query}
          onChange={(event) => {
            updateQuery(event.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Cari produk rajutan"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-activedescendant={
            activeItem ? `${listboxId}-${activeItem.key}` : undefined
          }
          className={cn(
            "min-h-11 w-full border-border-control text-sm text-foreground placeholder:text-muted-foreground",
            isNavbar
              ? "rounded-lg bg-storefront py-2 pr-11 pl-10"
              : "rounded-xl bg-surface py-2.5 pr-12 pl-11",
            FOCUS_RING,
          )}
        />

        {query.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleClear}
            aria-label="Hapus kata kunci pencarian"
            className={cn(
              "absolute top-1/2 right-0.5 min-h-11 min-w-11 -translate-y-1/2 rounded-lg text-muted-foreground hover:bg-storefront hover:text-foreground",
              FOCUS_RING,
            )}
          >
            <X aria-hidden="true" strokeWidth={1.75} className="size-4" />
          </Button>
        )}
      </form>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Saran pencarian produk"
          className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-50 max-h-[70dvh] overflow-y-auto rounded-xl border border-border-warm bg-surface p-3 shadow-sheet"
        >
          {!hasKeyword ? (
            <div className="space-y-2.5">
              <p className="px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Pencarian Populer
              </p>
              <div className="flex flex-wrap gap-2">
                {POPULAR_SEARCHES.map((label, idx) => {
                  const isActive = activeIndex === idx;
                  const href = buildSearchUrl(
                    label,
                    isCatalogPage,
                    searchParamsString,
                  );

                  return (
                    <Link
                      key={label}
                      id={`${listboxId}-popular-${idx}`}
                      href={href}
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        updateQuery(label);
                        closeSuggestions();
                        onNavigate?.();
                      }}
                      className={cn(
                        "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors",
                        FOCUS_RING,
                        isActive
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border-control bg-storefront text-foreground hover:border-primary hover:text-primary",
                      )}
                    >
                      <Search
                        aria-hidden="true"
                        strokeWidth={1.75}
                        className="size-3.5 shrink-0"
                      />
                      <span>{label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {isLoading && (
                <div className="flex items-center gap-2 px-2 py-2 text-sm text-muted-foreground">
                  <Loader2
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="size-4 animate-spin text-primary"
                  />
                  <span>Mencari saran produk...</span>
                </div>
              )}

              {!isLoading && errorMessage && (
                <p className="px-2 py-1.5 text-sm text-danger">
                  {errorMessage}
                </p>
              )}

              {!isLoading && !errorMessage && !hasAnySuggestion && (
                <p className="px-2 py-1.5 text-sm text-muted-foreground">
                  Belum ada saran cepat untuk &ldquo;{trimmedQuery}&rdquo;.
                </p>
              )}

              {kategoriCount > 0 && (
                <div className="space-y-1">
                  <p className="px-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Kategori
                  </p>
                  {suggestions.kategori.map((kat, idx) => {
                    const isActive = activeIndex === idx;
                    return (
                      <Link
                        key={kat.id}
                        id={`${listboxId}-kategori-${kat.id}`}
                        href={buildKategoriUrl(
                          kat.slug,
                          isCatalogPage,
                          searchParamsString,
                        )}
                        role="option"
                        aria-selected={isActive}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => {
                          updateQuery("");
                          closeSuggestions();
                          onNavigate?.();
                        }}
                        className={cn(
                          "flex min-h-11 items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors",
                          FOCUS_RING,
                          isActive
                            ? "bg-storefront font-semibold text-primary"
                            : "text-foreground hover:bg-storefront",
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Tag
                            aria-hidden="true"
                            strokeWidth={1.75}
                            className="size-4 shrink-0 text-primary"
                          />
                          <span className="truncate">{kat.nama}</span>
                        </span>
                        <ArrowUpRight
                          aria-hidden="true"
                          strokeWidth={1.75}
                          className="size-4 shrink-0 text-muted-foreground"
                        />
                      </Link>
                    );
                  })}
                </div>
              )}

              {produkCount > 0 && (
                <div className="space-y-1">
                  <p className="px-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Produk
                  </p>
                  {suggestions.produk.map((prod, idx) => {
                    const flatIdx = kategoriCount + idx;
                    const isActive = activeIndex === flatIdx;
                    return (
                      <Link
                        key={prod.id}
                        id={`${listboxId}-produk-${prod.id}`}
                        href={`/produk/${prod.slug}`}
                        role="option"
                        aria-selected={isActive}
                        onMouseEnter={() => setActiveIndex(flatIdx)}
                        onClick={() => {
                          closeSuggestions();
                          onNavigate?.();
                        }}
                        className={cn(
                          "flex min-h-11 items-center gap-3 rounded-lg px-2.5 py-2 transition-colors",
                          FOCUS_RING,
                          isActive
                            ? "bg-storefront text-primary"
                            : "text-foreground hover:bg-storefront",
                        )}
                      >
                        <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border-warm bg-storefront">
                          {prod.gambarUrl ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={prod.gambarUrl}
                              alt=""
                              loading="lazy"
                              className="size-full object-cover"
                            />
                          ) : (
                            <ImageOff
                              aria-hidden="true"
                              strokeWidth={1.75}
                              className="size-4 text-muted-foreground"
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {prod.nama}
                          </p>
                          <p className="text-xs font-semibold tabular-nums text-muted-foreground">
                            {formatRupiah(prod.harga)}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}

              <div className="border-t border-border-warm pt-2">
                <Link
                  id={`${listboxId}-lihat-semua`}
                  href={buildSearchUrl(
                    trimmedQuery,
                    isCatalogPage,
                    searchParamsString,
                  )}
                  role="option"
                  aria-selected={activeIndex === allOptionIndex}
                  onMouseEnter={() => setActiveIndex(allOptionIndex)}
                  onClick={() => {
                    closeSuggestions();
                    onNavigate?.();
                  }}
                  className={cn(
                    "flex min-h-11 items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm font-semibold text-primary transition-colors",
                    FOCUS_RING,
                    activeIndex === allOptionIndex
                      ? "bg-storefront text-primary-hover"
                      : "hover:bg-storefront hover:text-primary-hover",
                  )}
                >
                  <span className="truncate">
                    Lihat semua hasil untuk &ldquo;{trimmedQuery}&rdquo;
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="size-4 shrink-0"
                  />
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
