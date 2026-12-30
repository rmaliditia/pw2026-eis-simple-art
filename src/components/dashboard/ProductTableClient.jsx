"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { cn } from "@/lib/utils";
import ProductCardList from "./ProductCardList";
import ProductEmptyState from "./ProductEmptyState";
import ProductFormModal from "./ProductFormModal";
import ProductPagination from "./ProductPagination";
import ProductTable from "./ProductTable";
import ProductToolbar from "./ProductToolbar";
import { CONTROL, kirimJson } from "./productUtils";

const TUTUP = { open: false, produk: null, key: 0 };

export default function ProductTableClient({ data, meta, filter, daftarKategori }) {
  const router = useRouter();
  const [form, setForm] = useState(TUTUP);
  const [hapus, setHapus] = useState(TUTUP);
  const [menghapus, setMenghapus] = useState(false);
  const [errorHapus, setErrorHapus] = useState("");
  const [pesan, setPesan] = useState("");
  const [, startTransition] = useTransition();

  const difilter = Boolean(filter.cari || filter.kategori || filter.status);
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
    setMenghapus(true);
    setErrorHapus("");
    try {
      await kirimJson(`/api/produk/${hapus.produk.id}`, "DELETE");
      tutup(setHapus);
      berhasil(`Produk ${hapus.produk.nama} berhasil dihapus.`);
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
    <div className="flex min-w-0 flex-col gap-4 pb-4 md:pb-0">
      <div className="hidden items-center justify-between gap-3 md:flex">
        <h2 className="text-base font-semibold text-foreground">Daftar Produk</h2>
        <Button type="button" className={cn(CONTROL, "shrink-0 px-4")} onClick={tambah}>
          <Plus strokeWidth={1.75} aria-hidden="true" />
          Tambah Produk
        </Button>
      </div>

      <ProductToolbar filter={filter} daftarKategori={daftarKategori} />

      <p role="status" className="text-sm font-medium text-secondary empty:hidden">
        {pesan}
      </p>

      <section aria-label="Daftar produk" className="flex flex-col gap-3">
        {meta.total === 0 ? (
          <ProductEmptyState difilter={difilter} onTambah={tambah} />
        ) : (
          <>
            <ProductCardList data={data} {...aksi} />
            <ProductTable data={data} {...aksi} />
            <ProductPagination {...meta} filter={filter} />
          </>
        )}
      </section>

      {tampilFab && (
        <button type="button" onClick={tambah} aria-label="Tambah Produk" title="Tambah Produk"
          className="fixed right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-30 inline-flex size-14 items-center justify-center rounded-full bg-primary text-white shadow-sheet transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring md:hidden">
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
        open={hapus.open}
        onOpenChange={(buka) => !buka && tutup(setHapus)}
        variant="destructive"
        title={`Hapus produk ${hapus.produk?.nama ?? ""}?`}
        description={errorHapus ||
          "Produk dan fotonya dihapus permanen, termasuk dari keranjang pembeli. Jika hanya ingin menyembunyikannya, hilangkan centang Tayang di toko lewat Edit."}
        confirmLabel="Ya, Hapus"
        loadingLabel="Menghapus..."
        isLoading={menghapus}
        onConfirm={hapusProduk}
      />
    </div>
  );
}