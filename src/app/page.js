// src/app/page.js
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Flower2,
  Heart,
  PackageOpen,
  Scissors,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import ProductCard from "@/components/storefront/ProductCard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: {
    absolute: "Ei's Simple Art — Kerajinan Rajut Tangan & Jasa Jahit Kuningan",
  },
  description:
    "Usaha rumahan kerajinan rajut tangan handmade di Ciawigebang, Kuningan. Jelajahi boneka amigurumi, tas, dompet, aksesoris rajut bisa custom, serta alat & bahan merajut.",
};

const KATEGORI_IKON = {
  boneka: Heart,
  tas: ShoppingBag,
  dompet: Wallet,
  aksesoris: Flower2,
  "alat-dan-bahan": Scissors,
};

export default async function HomePage() {
  const [kategoriList, produkUnggulan] = await Promise.all([
    prisma.kategori.findMany({
      orderBy: { urutan: "asc" },
      take: 5,
      select: {
        id: true,
        nama: true,
        slug: true,
        deskripsi: true,
        urutan: true,
      },
    }),
    prisma.produk.findMany({
      where: { isAktif: true },
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      take: 8,
      select: {
        id: true,
        kategoriId: true,
        nama: true,
        slug: true,
        harga: true,
        stok: true,
        gambarUrl: true,
        isHandmade: true,
        bisaCustom: true,
        estimasiHariPo: true,
        isAktif: true,
        kategori: {
          select: {
            id: true,
            nama: true,
            slug: true,
          },
        },
      },
    }),
  ]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-10 px-4 py-6 sm:px-6 md:space-y-14 lg:px-8 lg:py-10">
      {/* 1. Hero Section */}
      <section
        aria-labelledby="hero-heading"
        className="grid items-center gap-6 lg:grid-cols-12 lg:gap-10"
      >
        <div className="order-2 space-y-4 lg:order-1 lg:col-span-6 lg:space-y-5">
          <p className="text-xs font-semibold tracking-wider text-secondary uppercase">
            Usaha Rumahan • Ciawigebang, Kuningan
          </p>
          <h1
            id="hero-heading"
            className="text-2xl font-bold tracking-tight text-foreground lg:text-4xl lg:leading-tight"
          >
            Kerajinan Rajut Tangan Hangat untuk Keseharian &amp; Hadiah Istimewa
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Boneka amigurumi, tas, dompet, dan aksesoris dirajut satu per satu
            dengan penuh ketelitian serta bisa custom warna. Tersedia pula alat
            &amp; bahan merajut untuk kebutuhan hobi Anda.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              render={<Link href="/katalog" />}
              nativeButton={false}
              className="h-auto min-h-11 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-storefront"
            >
              Lihat Katalog
              <ArrowRight
                className="size-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </Button>
            <Button
              variant="outline"
              render={<Link href="/tentang" />}
              nativeButton={false}
              className="h-auto min-h-11 rounded-lg border-border-control bg-surface px-5 py-2.5 text-sm font-medium text-foreground hover:bg-border-warm/40 focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-storefront"
            >
              Tentang Usaha Kami
            </Button>
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-6">
          <div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl border border-border-warm bg-surface lg:aspect-5/4">
            <Image
              src="/beranda-boneka-tas.jpeg"
              alt="Koleksi boneka amigurumi dan tas rajut tangan buatan Ei's Simple Art"
              fill
              preload
              sizes="(max-width: 1023px) 100vw, 48vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* 2. 5 Kategori Cepat (Horizontal) */}
      {kategoriList.length > 0 && (
        <section aria-labelledby="kategori-heading" className="space-y-4">
          <div className="space-y-1">
            <h2
              id="kategori-heading"
              className="text-lg font-semibold tracking-tight text-foreground sm:text-xl"
            >
              Telusuri Kategori
            </h2>
            <p className="text-sm text-muted-foreground">
              Pilih kategori produk rajut tangan atau perlengkapan merajut.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
            {kategoriList.map((kategori, index) => {
              const Icon = KATEGORI_IKON[kategori.slug] || ShoppingBag;
              const isAlatBahan = kategori.slug === "alat-dan-bahan";
              const isLastOddMobile =
                kategoriList.length % 2 === 1 &&
                index === kategoriList.length - 1;

              return (
                <Link
                  key={kategori.id}
                  href={`/katalog?kategori=${kategori.slug}`}
                  className={`group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-storefront ${
                    isLastOddMobile ? "col-span-2 sm:col-span-1" : ""
                  }`}
                >
                  <Card className="flex h-full min-h-14 flex-row items-center gap-3 rounded-xl border border-border-warm bg-surface px-3.5 py-3 ring-0 ring-transparent transition-colors [--card-spacing:0px] hover:border-border-control">
                    <span
                      aria-hidden="true"
                      className={`flex size-9 shrink-0 items-center justify-center rounded-lg bg-storefront ${
                        isAlatBahan ? "text-muted-foreground" : "text-primary"
                      }`}
                    >
                      <Icon className="size-5" strokeWidth={1.75} />
                    </span>
                    <span className="min-w-0 text-sm leading-snug font-medium text-foreground transition-colors group-hover:text-primary">
                      {kategori.nama}
                    </span>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Grid Produk Unggulan */}
      <section aria-labelledby="produk-unggulan-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <h2
              id="produk-unggulan-heading"
              className="text-lg font-semibold tracking-tight text-foreground sm:text-xl"
            >
              Produk Pilihan
            </h2>
            <p className="text-sm text-muted-foreground">
              Koleksi rajutan terbaru dan perlengkapan siap kirim.
            </p>
          </div>
          <Link
            href="/katalog"
            className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg px-2.5 text-sm font-medium text-primary transition-colors hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-storefront"
          >
            Lihat Semua
            <ArrowRight
              className="size-4"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Link>
        </div>

        {produkUnggulan.length > 0 ? (
          <div className="grid grid-cols-2 auto-rows-fr gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
            {produkUnggulan.map((produk) => (
              <ProductCard key={produk.id} produk={produk} />
            ))}
          </div>
        ) : (
          <Card className="flex flex-col items-center gap-3 rounded-xl border border-border-warm bg-surface px-6 py-10 text-center ring-0 ring-transparent [--card-spacing:0px]">
            <span
              aria-hidden="true"
              className="flex size-12 items-center justify-center rounded-full bg-storefront text-muted-foreground"
            >
              <PackageOpen className="size-6" strokeWidth={1.75} />
            </span>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-foreground">
                Produk sedang disiapkan
              </h3>
              <p className="max-w-md text-sm text-muted-foreground">
                Saat ini belum ada produk aktif di halaman beranda. Anda tetap
                dapat membuka halaman katalog untuk memeriksa pembaruan koleksi.
              </p>
            </div>
            <Button
              render={<Link href="/katalog" />}
              nativeButton={false}
              className="mt-1 h-auto min-h-11 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              Buka Katalog
            </Button>
          </Card>
        )}
      </section>

      {/* 4. Banner Cerita Usaha Rumahan */}
      <section aria-labelledby="cerita-heading">
        <Card className="grid gap-0 overflow-hidden rounded-2xl border border-border-warm bg-surface py-0 ring-0 ring-transparent [--card-spacing:0px] lg:grid-cols-12">
          <div className="relative aspect-4/3 w-full bg-storefront lg:col-span-5 lg:aspect-auto lg:min-h-75">
            <Image
              src="/beranda-ibu-merajut.jpeg"
              alt="Proses merajut tangan di usaha rumahan Ei's Simple Art, Ciawigebang, Kuningan"
              fill
              sizes="(max-width: 1023px) 100vw, 42vw"
              className="object-cover"
            />
          </div>

          <div className="flex flex-col justify-center space-y-4 p-5 sm:p-7 lg:col-span-7 lg:p-10">
            <p className="text-xs font-semibold tracking-wider text-secondary uppercase">
              Cerita Usaha Rumahan
            </p>
            <h2
              id="cerita-heading"
              className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
            >
              Dirajut Tangan dari Ciawigebang, Kuningan
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Ei&apos;s Simple Art adalah usaha rumahan kerajinan rajut tangan
              di Dusun Cimuda, Kec. Ciawigebang, Kab. Kuningan. Setiap rajutan
              dikerjakan langsung dengan sabar agar rapi dan awet, berdampingan
              dengan layanan jasa jahit dan permak untuk warga sekitar.
            </p>
            <div className="pt-1">
              <Button
                variant="outline"
                render={<Link href="/tentang" />}
                nativeButton={false}
                className="h-auto min-h-11 rounded-lg border-border-control bg-surface px-5 py-2.5 text-sm font-medium text-foreground hover:bg-storefront focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                Tentang Usaha Kami
                <ArrowRight
                  className="size-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Button>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
