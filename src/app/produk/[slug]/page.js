import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/session";
import { formatRupiah } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ProductCard from "@/components/storefront/ProductCard";
import ProductGallery from "@/components/produk/ProductGallery";
import ProductPurchaseBox from "@/components/produk/ProductPurchaseBox";

async function getProductBySlug(slug) {
  return prisma.produk.findFirst({
    where: {
      slug,
      isAktif: true,
    },
    include: {
      kategori: {
        select: {
          id: true,
          nama: true,
          slug: true,
        },
      },
    },
  });
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const produk = await getProductBySlug(slug);

  if (!produk) {
    return {
      title: "Produk Tidak Ditemukan | Ei's Simple Art",
      description: "Produk yang kamu cari tidak tersedia di katalog Ei's Simple Art.",
    };
  }

  return {
    title: `${produk.nama} | Ei's Simple Art`,
    description: produk.deskripsi.slice(0, 160),
  };
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const produk = await getProductBySlug(slug);

  if (!produk) {
    notFound();
  }

  const [session, relatedProducts] = await Promise.all([
    getServerSession().catch(() => null),
    prisma.produk.findMany({
      where: {
        isAktif: true,
        kategoriId: produk.kategoriId,
        id: { not: produk.id },
      },
      include: {
        kategori: {
          select: {
            id: true,
            nama: true,
            slug: true,
          },
        },
      },
      take: 4,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const isAuthenticated = Boolean(session?.user?.id);
  const waNumber = process.env.NEXT_PUBLIC_WA_NUMBER || "";
  const isAlatBahan = produk.kategori?.slug === "alat-dan-bahan" || !produk.isHandmade;
  const showHandmadeNote = Boolean(produk.isHandmade && !isAlatBahan);
  const showCustomFeatures = Boolean(produk.bisaCustom && !isAlatBahan);

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
        <Link href="/" className="hover:text-[var(--primary)]">
          Beranda
        </Link>
        <span>/</span>
        <Link href="/katalog" className="hover:text-[var(--primary)]">
          Katalog
        </Link>
        {produk.kategori && (
          <>
            <span>/</span>
            <Link
              href={`/katalog?kategori=${produk.kategori.slug}`}
              className="hover:text-[var(--primary)]"
            >
              {produk.kategori.nama}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="font-medium text-[var(--text-primary)]">{produk.nama}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        <ProductGallery
          nama={produk.nama}
          gambarUrl={produk.gambarUrl}
          galeriUrl={produk.galeriUrl}
        />

        <section className="space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {produk.kategori && (
                <Badge variant="outline">{produk.kategori.nama}</Badge>
              )}
              {showCustomFeatures && (
                <Badge className="bg-[var(--secondary-tint)] text-[var(--secondary)]">
                  Bisa Custom
                </Badge>
              )}
              {produk.estimasiHariPo && produk.stok > 0 && (
                <Badge className="bg-[#FEF3C7] text-[#92400E]">
                  PO {produk.estimasiHariPo} hari
                </Badge>
              )}
            </div>

            <h1 className="text-xl font-semibold text-[var(--text-primary)] lg:text-2xl">
              {produk.nama}
            </h1>

            {showHandmadeNote && (
              <p className="text-xs font-medium text-[var(--secondary)]">
                Dibuat 100% handmade di Ciawigebang, Kuningan
              </p>
            )}

            <p className="text-xl font-semibold tabular-nums text-[var(--primary)]">
              {formatRupiah(produk.harga)}
            </p>
          </div>

          <Card className="border-[var(--border-warm)] bg-white">
            <CardContent className="space-y-3 p-4 text-sm">
              <p className="text-[var(--text-muted)]">
                {produk.stok > 3
                  ? `Tersedia (${produk.stok} pcs)`
                  : produk.stok > 0
                    ? `Stok terbatas: tinggal ${produk.stok} pcs`
                    : showCustomFeatures
                      ? "Slot pengerjaan sedang penuh / stok habis"
                      : "Stok sedang habis"}
              </p>

              <p className="text-xs text-[var(--text-muted)]">
                Ongkir mulai Rp12.000 (Jawa Barat), dihitung otomatis sesuai provinsi tujuan saat checkout.
              </p>

              <ProductPurchaseBox
                produk={produk}
                isAuthenticated={isAuthenticated}
                waNumber={waNumber}
              />

              <div className="flex flex-wrap gap-3 pt-1">
                <Button
                  nativeButton={false}
                  render={<Link href="/katalog" />}
                  variant="outline"
                  className="min-h-11"
                >
                  Kembali ke Katalog
                </Button>
              </div>
            </CardContent>
          </Card>

          <section aria-label="Spesifikasi produk" className="space-y-4 border-t border-[var(--border-warm)] pt-5">
            <div>
              <h2 className="text-base font-medium text-[var(--text-primary)]">Deskripsi</h2>
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[var(--text-primary)]">
                {produk.deskripsi}
              </p>
            </div>

            <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              {produk.bahanBenang && (
                <div className="rounded-lg border border-[var(--border-warm)] bg-white p-3">
                  <dt className="text-xs text-[var(--text-muted)]">Bahan / Benang</dt>
                  <dd className="mt-0.5 font-medium text-[var(--text-primary)]">{produk.bahanBenang}</dd>
                </div>
              )}
              {produk.ukuran && (
                <div className="rounded-lg border border-[var(--border-warm)] bg-white p-3">
                  <dt className="text-xs text-[var(--text-muted)]">Ukuran</dt>
                  <dd className="mt-0.5 font-medium text-[var(--text-primary)]">{produk.ukuran}</dd>
                </div>
              )}
              <div className="rounded-lg border border-[var(--border-warm)] bg-white p-3">
                <dt className="text-xs text-[var(--text-muted)]">Estimasi Pengerjaan</dt>
                <dd className="mt-0.5 font-medium text-[var(--text-primary)]">
                  {produk.estimasiHariPo ? `Pre-Order ±${produk.estimasiHariPo} hari kerja` : "Ready Stock"}
                </dd>
              </div>
              {produk.caraPerawatan && !isAlatBahan && (
                <div className="rounded-lg border border-[var(--border-warm)] bg-white p-3 sm:col-span-2">
                  <dt className="text-xs text-[var(--text-muted)]">Cara Perawatan</dt>
                  <dd className="mt-0.5 text-[var(--text-primary)]">{produk.caraPerawatan}</dd>
                </div>
              )}
            </dl>

            <div className="rounded-xl border border-[var(--border-warm)] bg-white p-4 text-xs leading-relaxed text-[var(--text-muted)]">
              <p className="font-medium text-[var(--text-primary)]">Garansi Retur & Info Pembuat</p>
              <p className="mt-1">
                Klaim retur maksimal 3×24 jam sejak paket diterima dengan video unboxing tanpa jeda.
                Pesanan custom tidak dapat diretur karena perubahan selera.{" "}
                <Link href="/tentang" className="font-medium text-[var(--primary)] underline">
                  Lihat profil usaha di Ciawigebang, Kuningan
                </Link>
                .
              </p>
            </div>
          </section>
        </section>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-12 space-y-4 border-t border-[var(--border-warm)] pt-8">
          <h2 className="text-lg font-medium text-[var(--text-primary)]">Produk Terkait</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} produk={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
