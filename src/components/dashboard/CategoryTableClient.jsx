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
    <div className="min-h-full min-w-0 bg-admin">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border-warm bg-surface px-4 py-3 sm:px-6 lg:px-8">
        <h1 className="text-xl font-semibold text-foreground lg:text-2xl">Kategori Produk</h1>
        <Button className={cn(CONTROL, "px-4")} onClick={tambah}>
          <Plus strokeWidth={1.75} aria-hidden="true" />
          Tambah Kategori
        </Button>
      </header>

      <div className="flex flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8 lg:py-6">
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
      </div>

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