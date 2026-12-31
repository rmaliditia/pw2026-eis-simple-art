"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Info, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import CategoryCardList from "./CategoryCardList";
import CategoryEmptyState from "./CategoryEmptyState";
import CategoryFormModal from "./CategoryFormModal";
import CategoryKpiCards from "./CategoryKpiCards";
import CategoryPagination from "./CategoryPagination";
import CategorySearch from "./CategorySearch";
import CategoryTable from "./CategoryTable";
import DeleteConfirmDialog from "./DeleteConfirmDialog";
import {
  CONTROL,
  DEFAULT_SORT,
  DEFAULT_STATUS_FILTER,
} from "./categoryUtils";

const TUTUP = { open: false, kategori: null, key: 0 };
const DEFAULT_SUMMARY = {
  totalKategori: 0,
  totalProduk: 0,
  kategoriTerisi: 0,
  kategoriKosong: 0,
  kategoriTerbanyak: null,
};

export default function CategoryTableClient({
  data,
  meta,
  summary,
  cari = "",
  status = DEFAULT_STATUS_FILTER,
  sort = DEFAULT_SORT,
  urutanBerikutnya,
}) {
  const router = useRouter();
  const [form, setForm] = useState(TUTUP);
  const [hapus, setHapus] = useState(TUTUP);
  const [pesan, setPesan] = useState("");

  const ringkasan = summary ?? DEFAULT_SUMMARY;
  const adaFilter = Boolean(cari) || status !== DEFAULT_STATUS_FILTER;
  // Sembunyikan FAB saat DB benar-benar kosong tanpa filter agar tidak dobel dengan tombol empty state
  const tampilFab = ringkasan.totalKategori > 0 || adaFilter;

  const buka = (setter, kategori) => {
    setPesan("");
    setter((lama) => ({ open: true, kategori, key: lama.key + 1 }));
  };
  const tutup = (setter) => setter((lama) => ({ ...lama, open: false }));

  const selesai = (setter, teks) => {
    tutup(setter);
    setPesan(teks);
    router.refresh();
  };

  const tambah = () => buka(setForm, null);
  const aksi = {
    onEdit: (kategori) => buka(setForm, kategori),
    onDelete: (kategori) => buka(setHapus, kategori),
  };

  return (
    <div className="flex min-w-0 flex-col gap-5 pb-4 md:pb-0">
      {/* Page Header */}
      <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between md:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold text-foreground lg:text-2xl">
            Kategori
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Kelola pengelompokan produk dan urutan tampil di katalog toko.
          </p>
        </div>

        <Button
          type="button"
          className={cn(CONTROL, "hidden shrink-0 px-4 md:inline-flex")}
          onClick={tambah}
        >
          <Plus size={16} strokeWidth={2} aria-hidden="true" />
          Tambah Kategori
        </Button>
      </div>

      {/* 4 Kartu KPI Jujur dari DB */}
      <CategoryKpiCards summary={ringkasan} />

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

      {/* Kontainer Utama: Toolbar + Tabel/Kartu + Footer Pagination */}
      <section aria-labelledby="daftar-kategori-heading" className="min-w-0">
        <h2 id="daftar-kategori-heading" className="sr-only">
          Daftar Kategori Produk
        </h2>

        <div className="flex flex-col gap-3 md:gap-0 md:overflow-hidden md:rounded-xl md:border md:border-border-warm md:bg-surface">
          <CategorySearch
            cari={cari}
            status={status}
            sort={sort}
            summary={ringkasan}
          />

          {meta.total === 0 ? (
            <CategoryEmptyState
              cari={cari}
              status={status}
              onTambah={tambah}
            />
          ) : (
            <>
              <CategoryCardList data={data} {...aksi} />
              <CategoryTable data={data} {...aksi} />
              <CategoryPagination
                {...meta}
                cari={cari}
                status={status}
                sort={sort}
              />
            </>
          )}
        </div>
      </section>

      <p className="flex items-start gap-2 text-xs font-medium text-muted-foreground">
        <Info className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        Kategori yang masih memiliki produk tidak dapat dihapus demi menjaga
        integritas katalog.
      </p>

      {tampilFab && (
        <button
          type="button"
          onClick={tambah}
          aria-label="Tambah Kategori"
          title="Tambah Kategori"
          className="fixed right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-30 inline-flex size-14 items-center justify-center rounded-full bg-primary text-white shadow-sheet transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring md:hidden"
        >
          <Plus size={24} strokeWidth={2} aria-hidden="true" />
        </button>
      )}

      <CategoryFormModal
        key={`form-${form.key}`}
        open={form.open}
        kategori={form.kategori}
        urutanBerikutnya={urutanBerikutnya}
        onClose={() => tutup(setForm)}
        onSaved={(teks) => selesai(setForm, teks)}
      />
      <DeleteConfirmDialog
        key={`hapus-${hapus.key}`}
        open={hapus.open}
        kategori={hapus.kategori}
        onClose={() => tutup(setHapus)}
        onDeleted={(teks) => selesai(setHapus, teks)}
      />
    </div>
  );
}