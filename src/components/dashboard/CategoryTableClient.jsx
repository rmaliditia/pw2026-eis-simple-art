"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Info, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import CategoryCardList from "./CategoryCardList";
import CategoryEmptyState from "./CategoryEmptyState";
import CategoryFormModal from "./CategoryFormModal";
import CategoryPagination from "./CategoryPagination";
import CategorySearch from "./CategorySearch";
import CategoryTable from "./CategoryTable";
import DeleteConfirmDialog from "./DeleteConfirmDialog";
import { CONTROL } from "./categoryUtils";

const TUTUP = { open: false, kategori: null, key: 0 };

export default function CategoryTableClient({ data, meta, cari, urutanBerikutnya }) {
  const router = useRouter();
  const [form, setForm] = useState(TUTUP);
  const [hapus, setHapus] = useState(TUTUP);
  const [pesan, setPesan] = useState("");

  // Sembunyikan FAB saat data benar-benar kosong tanpa pencarian agar tidak dobel dengan tombol empty state
  const tampilFab = meta.total > 0 || Boolean(cari);

  // key baru setiap dibuka agar isi & pesan error dialog selalu segar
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
    <div className="flex min-w-0 flex-col gap-4 pb-4 md:pb-0">
      <div className="hidden items-center justify-between gap-3 md:flex">
        <h2 className="text-base font-semibold text-foreground">
          Daftar Kategori Produk
        </h2>
        <Button
          type="button"
          className={cn(CONTROL, "shrink-0 px-4")}
          onClick={tambah}
        >
          <Plus strokeWidth={1.75} aria-hidden="true" />
          Tambah Kategori
        </Button>
      </div>

      <CategorySearch cari={cari} />

      <p role="status" className="text-sm font-medium text-secondary empty:hidden">
        {pesan}
      </p>

      <section aria-label="Daftar kategori produk" className="flex flex-col gap-3">
        {meta.total === 0 ? (
          <CategoryEmptyState cari={cari} onTambah={tambah} />
        ) : (
          <>
            <CategoryCardList data={data} {...aksi} />
            <CategoryTable data={data} {...aksi} />
            <CategoryPagination {...meta} cari={cari} />
          </>
        )}
      </section>

      <p className="flex items-start gap-2 text-xs font-medium text-muted-foreground">
        <Info className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        Kategori yang masih memiliki produk tidak dapat dihapus demi menjaga integritas katalog.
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