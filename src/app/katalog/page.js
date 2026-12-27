// src/app/katalog/page.js
import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import SearchSuggestions from "@/components/katalog/SearchSuggestions";
import FilterSheet from "@/components/katalog/FilterSheet";
import ActiveFilterChips from "@/components/katalog/ActiveFilterChips";
import CatalogControls from "@/components/katalog/CatalogControls";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Katalog Produk",
  description:
    "Jelajahi koleksi kerajinan rajut tangan handmade bisa custom seperti boneka amigurumi, tas, dompet, aksesoris, serta alat dan bahan merajut dari Ei's Simple Art.",
};

const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 48;
const MAX_CARI_LENGTH = 100;

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-storefront)]";

const PRODUK_CARD_SELECT = {
  id: true,
  nama: true,
  slug: true,
  harga: true,
  stok: true,
  gambarUrl: true,
  isHandmade: true,
  bisaCustom: true,
  estimasiHariPo: true,
  kategori: {
    select: {
      id: true,
      nama: true,
      slug: true,
    },
  },
};

function readSingleParam(params, key) {
  const raw = params?.[key];
  if (Array.isArray(raw)) return typeof raw[0] === "string" ? raw[0] : "";
  return typeof raw === "string" ? raw : "";
}

function parseNonNegativeInt(raw) {
  const digits = String(raw ?? "").replace(/\D/g, "");
  if (!digits) return null;
  const num = Number.parseInt(digits, 10);
  return Number.isFinite(num) && num >= 0 ? num : null;
}

function parseCatalogParams(rawParams) {
  const cari = readSingleParam(rawParams, "cari")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, MAX_CARI_LENGTH);
  const kategori = readSingleParam(rawParams, "kategori").trim();

  const rawHandmade = readSingleParam(rawParams, "handmade").trim();
  const handmade =
    rawHandmade === "true" || rawHandmade === "false" ? rawHandmade : "";

  const bisaCustom =
    readSingleParam(rawParams, "bisaCustom").trim() === "true" ? "true" : "";
  const readyStock =
    readSingleParam(rawParams, "readyStock").trim() === "true" ? "true" : "";

  let minHargaNum = parseNonNegativeInt(readSingleParam(rawParams, "minHarga"));
  let maxHargaNum = parseNonNegativeInt(readSingleParam(rawParams, "maxHarga"));
  if (
    minHargaNum !== null &&
    maxHargaNum !== null &&
    minHargaNum > maxHargaNum
  ) {
    [minHargaNum, maxHargaNum] = [maxHargaNum, minHargaNum];
  }

  const rawSort = readSingleParam(rawParams, "sort").trim();
  const sort =
    rawSort === "harga_asc" || rawSort === "harga_desc" ? rawSort : "terbaru";

  const rawPage = parseNonNegativeInt(readSingleParam(rawParams, "page"));
  const page = rawPage && rawPage >= 1 ? rawPage : 1;

  const rawLimit = parseNonNegativeInt(readSingleParam(rawParams, "limit"));
  const limit =
    rawLimit && rawLimit >= 1 ? Math.min(rawLimit, MAX_LIMIT) : DEFAULT_LIMIT;

  return {
    filters: {
      cari,
      kategori,
      handmade,
      bisaCustom,
      readyStock,
      minHarga: minHargaNum !== null ? String(minHargaNum) : "",
      maxHarga: maxHargaNum !== null ? String(maxHargaNum) : "",
      sort,
    },
    minHargaNum,
    maxHargaNum,
    page,
    limit,
  };
}

function buildOrderBy(sort) {
  if (sort === "harga_asc") {
    return [{ harga: "asc" }, { createdAt: "desc" }, { id: "asc" }];
  }
  if (sort === "harga_desc") {
    return [{ harga: "desc" }, { createdAt: "desc" }, { id: "asc" }];
  }
  return [{ createdAt: "desc" }, { id: "asc" }];
}

function buildPageUrl(filters, targetPage, limit) {
  const params = new URLSearchParams();
  if (filters.cari) params.set("cari", filters.cari);
  if (filters.kategori) params.set("kategori", filters.kategori);
  if (filters.handmade) params.set("handmade", filters.handmade);
  if (filters.bisaCustom === "true") params.set("bisaCustom", "true");
  if (filters.readyStock === "true") params.set("readyStock", "true");
  if (filters.minHarga) params.set("minHarga", filters.minHarga);
  if (filters.maxHarga) params.set("maxHarga", filters.maxHarga);
  if (filters.sort !== "terbaru") params.set("sort", filters.sort);
  if (limit !== DEFAULT_LIMIT) params.set("limit", String(limit));
  if (targetPage > 1) params.set("page", String(targetPage));

  const qs = params.toString();
  return qs ? `/katalog?${qs}` : "/katalog";
}

function getPaginationItems(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const pages = new Set([1, totalPages, currentPage]);
  if (currentPage > 1) pages.add(currentPage - 1);
  if (currentPage < totalPages) pages.add(currentPage + 1);

  const sorted = Array.from(pages).sort((a, b) => a - b);
  const result = [];

  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
      result.push(`ellipsis-${sorted[i - 1]}`);
    }
    result.push(sorted[i]);
  }

  return result;
}

export default async function KatalogPage({ searchParams }) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const { filters, minHargaNum, maxHargaNum, page, limit } =
    parseCatalogParams(resolvedSearchParams);

  const baseSearchWhere = {
    isAktif: true,
    ...(filters.cari
      ? {
          OR: [
            { nama: { contains: filters.cari, mode: "insensitive" } },
            { deskripsi: { contains: filters.cari, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const filteredWhere = {
    ...baseSearchWhere,
    ...(filters.kategori ? { kategori: { slug: filters.kategori } } : {}),
    ...(filters.handmade === "true" ? { isHandmade: true } : {}),
    ...(filters.handmade === "false" ? { isHandmade: false } : {}),
    ...(filters.bisaCustom === "true" ? { bisaCustom: true } : {}),
    ...(filters.readyStock === "true" ? { stok: { gt: 0 } } : {}),
    ...(minHargaNum !== null || maxHargaNum !== null
      ? {
          harga: {
            ...(minHargaNum !== null ? { gte: minHargaNum } : {}),
            ...(maxHargaNum !== null ? { lte: maxHargaNum } : {}),
          },
        }
      : {}),
  };

  const orderBy = buildOrderBy(filters.sort);

  const [kategoriList, totalProduk, initialProdukList, rawCatalogIndex] =
    await Promise.all([
      prisma.kategori.findMany({
        orderBy: [{ urutan: "asc" }, { nama: "asc" }],
        select: { id: true, nama: true, slug: true },
      }),
      prisma.produk.count({ where: filteredWhere }),
      prisma.produk.findMany({
        where: filteredWhere,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        select: PRODUK_CARD_SELECT,
      }),
      prisma.produk.findMany({
        where: baseSearchWhere,
        select: {
          harga: true,
          stok: true,
          isHandmade: true,
          bisaCustom: true,
          kategori: { select: { slug: true } },
        },
      }),
    ]);

  const totalPages = Math.max(1, Math.ceil(totalProduk / limit));
  const currentPage = Math.min(page, totalPages);

  const produkList =
    page > totalPages && totalProduk > 0
      ? await prisma.produk.findMany({
          where: filteredWhere,
          orderBy,
          skip: (currentPage - 1) * limit,
          take: limit,
          select: PRODUK_CARD_SELECT,
        })
      : initialProdukList;

  const catalogIndex = rawCatalogIndex.map((item) => ({
    harga: item.harga,
    stok: item.stok,
    isHandmade: item.isHandmade,
    bisaCustom: item.bisaCustom,
    kategoriSlug: item.kategori?.slug ?? "",
  }));

  const paginationItems = getPaginationItems(currentPage, totalPages);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Header Katalog & Search Bar Inline (Khusus Mobile) */}
      <section aria-labelledby="katalog-heading">
        <div className="space-y-1">
          <h1
            id="katalog-heading"
            className="text-xl font-semibold tracking-tight text-foreground lg:text-2xl"
          >
            Katalog Produk
          </h1>
          <p className="text-sm text-muted-foreground">
            Koleksi rajutan tangan buatan rumah serta alat dan bahan merajut
            pilihan.
          </p>
        </div>

        <div className="mt-4 w-full md:hidden">
          <Suspense
            fallback={
              <div className="h-11 w-full animate-pulse rounded-xl bg-border-warm/60" />
            }
          >
            <SearchSuggestions initialQuery={filters.cari} />
          </Suspense>
        </div>
      </section>

      {/* Konten Utama: Sidebar Desktop + Area Hasil Produk */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8">
        <div className="hidden lg:block">
          <Suspense fallback={null}>
            <FilterSheet
              mode="sidebar"
              kategoriList={kategoriList}
              catalogIndex={catalogIndex}
              initialFilters={filters}
              totalProduk={totalProduk}
            />
          </Suspense>
        </div>

        <section
          aria-label="Daftar produk katalog"
          className="min-w-0 space-y-5"
        >
          <Suspense fallback={null}>
            <ActiveFilterChips kategoriList={kategoriList} />
          </Suspense>

          <Suspense fallback={null}>
            <CatalogControls
              totalProduk={totalProduk}
              produkList={produkList}
              kategoriList={kategoriList}
              catalogIndex={catalogIndex}
              initialFilters={filters}
              showActiveChips={false}
            />
          </Suspense>

          {totalPages > 1 && (
            <nav
              aria-label="Navigasi halaman katalog"
              className="flex flex-wrap items-center justify-center gap-1.5 border-t border-border-warm pt-6"
            >
              {currentPage > 1 ? (
                <Button
                  variant="outline"
                  render={
                    <Link
                      href={buildPageUrl(filters, currentPage - 1, limit)}
                    />
                  }
                  nativeButton={false}
                  aria-label="Halaman sebelumnya"
                  className={cn(
                    "min-h-11 min-w-11 gap-1 rounded-lg border-border-control bg-surface px-3 text-sm font-medium text-foreground hover:bg-storefront hover:text-primary",
                    FOCUS_RING,
                  )}
                >
                  <ChevronLeft
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="size-4"
                  />
                  <span className="hidden sm:inline">Sebelumnya</span>
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  disabled
                  aria-label="Halaman sebelumnya"
                  className="min-h-11 min-w-11 gap-1 rounded-lg border-border-warm bg-surface px-3 text-sm font-medium text-muted-foreground"
                >
                  <ChevronLeft
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="size-4"
                  />
                  <span className="hidden sm:inline">Sebelumnya</span>
                </Button>
              )}

              {paginationItems.map((item) => {
                if (typeof item === "string") {
                  return (
                    <span
                      key={item}
                      aria-hidden="true"
                      className="inline-flex min-h-11 min-w-8 items-center justify-center text-sm text-muted-foreground"
                    >
                      &hellip;
                    </span>
                  );
                }

                const isCurrent = item === currentPage;

                return (
                  <Button
                    key={item}
                    variant={isCurrent ? "default" : "outline"}
                    render={<Link href={buildPageUrl(filters, item, limit)} />}
                    nativeButton={false}
                    aria-current={isCurrent ? "page" : undefined}
                    aria-label={`Halaman ${item}`}
                    className={cn(
                      "min-h-11 min-w-11 rounded-lg px-3 text-sm font-medium tabular-nums",
                      FOCUS_RING,
                      isCurrent
                        ? "bg-primary text-primary-foreground hover:bg-primary-hover"
                        : "border-border-control bg-surface text-foreground hover:bg-storefront hover:text-primary",
                    )}
                  >
                    {item}
                  </Button>
                );
              })}

              {currentPage < totalPages ? (
                <Button
                  variant="outline"
                  render={
                    <Link
                      href={buildPageUrl(filters, currentPage + 1, limit)}
                    />
                  }
                  nativeButton={false}
                  aria-label="Halaman berikutnya"
                  className={cn(
                    "min-h-11 min-w-11 gap-1 rounded-lg border-border-control bg-surface px-3 text-sm font-medium text-foreground hover:bg-storefront hover:text-primary",
                    FOCUS_RING,
                  )}
                >
                  <span className="hidden sm:inline">Berikutnya</span>
                  <ChevronRight
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="size-4"
                  />
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  disabled
                  aria-label="Halaman berikutnya"
                  className="min-h-11 min-w-11 gap-1 rounded-lg border-border-warm bg-surface px-3 text-sm font-medium text-muted-foreground"
                >
                  <span className="hidden sm:inline">Berikutnya</span>
                  <ChevronRight
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="size-4"
                  />
                </Button>
              )}
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
