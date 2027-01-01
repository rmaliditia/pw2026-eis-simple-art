"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { cn } from "@/lib/utils";
import ProductCardList from "./ProductCardList";
import ProductEmptyState from "./ProductEmptyState";
import ProductFormModal from "./ProductFormModal";
import ProductKpiCards from "./ProductKpiCards";
import ProductPagination from "./ProductPagination";
import ProductTable from "./ProductTable";
import ProductToolbar from "./ProductToolbar";
import { adaFilterProduk, CONTROL, kirimJson } from "./productUtils";

const TUTUP = { open: false, produk: null, key: 0 };

export default function ProductTableClient({
  data,
  meta,
  filter,
  daftarKategori,
  summary,
  indexProduk = null,
}) {
  const router = useRouter();
  const [form, setForm] = useState(TUTUP);
  const [hapus, setHapus] = useState(TUTUP);
  const [menghapus, setMenghapus] = useState(false);
  const [errorHapus, setErrorHapus] = useState("");
  const [pesan, setPesan] = useState("");
  const [, startTransition] = useTransition();

  const difilter = adaFilterProduk(filter);
  // Sembunyikan FAB saat DB benar-benar kosong tanpa filter agar tidak dobel dengan tombol empty state
  const tampilFab = meta.total > 0 || difilter;

  const muatUlang = () => startTransition(() => router.refresh());

  // key baru setiap dibuka agar isi dialog selalu segar
  const buka = (setter, produk) => {
    setPesan("");
    setErrorHapus("");
    setter((lama) => ({ open: true, produk, key: lama.key + 1 }));
  };

  const tutup = (setter) => setter((lama) => ({ ...lama, open: false }));

  const berhasil = (teks) => {
    setPesan(teks);
    muatUlang();
  };

  async function hapusProduk() {
    const target = hapus.produk;
    if (!target) return;

    setMenghapus(true);
    setErrorHapus("");
    try {
      await kirimJson(`/api/produk/${target.id}`, "DELETE");
      tutup(setHapus);
      berhasil(`Produk ${target.nama} berhasil dihapus.`);
    } catch (err) {
      setErrorHapus(err.message);
    } finally {
      setMenghapus(false);
    }
  }

  const tambah = () => buka(setForm, null);
  const aksi = {
    onEdit: (produk) => buka(setForm, produk),
    onDelete: (produk) => buka(setHapus, produk),
  };

  return (
    <div className="flex min-w-0 flex-col gap-5 pb-4 md:pb-0">
      {/* Page Header */}
      <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between md:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold text-foreground lg:text-2xl">
            Produk &amp; Stok
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Kelola katalog produk, harga, stok, dan status tayang di toko.
          </p>
        </div>

        <Button
          type="button"
          className={cn(CONTROL, "hidden shrink-0 px-4 md:inline-flex")}
          onClick={tambah}
        >
          <Plus size={16} strokeWidth={2} aria-hidden="true" />
          Tambah Produk
        </Button>
      </div>

      {/* Pesan Status Mutasi */}
      {pesan && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg border border-secondary/25 bg-secondary-tint px-4 py-2.5 text-sm font-medium text-secondary"
        >
          <CheckCircle2
            size={16}
            strokeWidth={1.75}
            aria-hidden="true"
            className="shrink-0"
          />
          <span>{pesan}</span>
        </p>
      )}

      {/* 4 Card KPI Produk */}
      <ProductKpiCards summary={summary} />

      <ProductToolbar
        filter={filter}
        daftarKategori={daftarKategori}
        indexProduk={indexProduk}
        totalProduk={meta.total}
      />

      <section
        aria-labelledby="daftar-produk-heading"
        className="flex min-w-0 flex-col gap-3"
      >
        <h2 id="daftar-produk-heading" className="sr-only">
          Daftar Produk
        </h2>

        {meta.total === 0 ? (
          <ProductEmptyState difilter={difilter} onTambah={tambah} />
        ) : (
          <>
            <ProductCardList data={data} {...aksi} />
            <ProductTable
              data={data}
              page={meta.page}
              limit={meta.limit}
              {...aksi}
            />
            <ProductPagination {...meta} filter={filter} />
          </>
        )}
      </section>

      {tampilFab && (
        <button
          type="button"
          onClick={tambah}
          aria-label="Tambah Produk"
          title="Tambah Produk"
          className="fixed right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-30 inline-flex size-14 items-center justify-center rounded-full bg-primary text-white shadow-sheet transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring md:hidden"
        >
          <Plus size={24} strokeWidth={2} aria-hidden="true" />
        </button>
      )}

      <ProductFormModal
        key={`form-${form.key}`}
        open={form.open}
        produk={form.produk}
        daftarKategori={daftarKategori}
        onClose={() => tutup(setForm)}
        onSaved={(teks) => {
          tutup(setForm);
          berhasil(teks);
        }}
      />

      <ConfirmDialog
        key={`hapus-${hapus.key}`}
        open={hapus.open}
        onOpenChange={(terbuka) => {
          if (!terbuka && !menghapus) {
            setErrorHapus("");
            tutup(setHapus);
          }
        }}
        variant="destructive"
        title={`Hapus produk ${hapus.produk?.nama ?? ""}?`}
        description="Produk dan fotonya dihapus permanen, termasuk dari keranjang pembeli. Jika hanya ingin menyembunyikannya, hilangkan centang Tayang di toko lewat Edit."
        error={errorHapus}
        confirmLabel="Ya, Hapus"
        loadingLabel="Menghapus..."
        isLoading={menghapus}
        onConfirm={hapusProduk}
      />
    </div>
  );
}
