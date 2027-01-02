"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import CategoryCardList from "./CategoryCardList";
import CategoryEmptyState from "./CategoryEmptyState";
import CategoryFormModal from "./CategoryFormModal";
import CategoryKpiCards from "./CategoryKpiCards";
import CategoryPagination from "./CategoryPagination";
import CategorySearch from "./CategorySearch";
import CategoryTable from "./CategoryTable";
import {
  CONTROL,
  DEFAULT_SORT,
  DEFAULT_STATUS_FILTER,
  hrefKategori,
  LIMIT_KATEGORI,
} from "./categoryUtils";
import DeleteConfirmDialog from "./DeleteConfirmDialog";

const DURASI_NOTIFIKASI_MS = 5000;

export default function CategoryTableClient({
  data = [],
  meta,
  summary = null,
  cari = "",
  status = DEFAULT_STATUS_FILTER,
  sort = DEFAULT_SORT,
  urutanBerikutnya = 1,
}) {
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();

  const [formTerbuka, setFormTerbuka] = useState(false);
  const [kategoriEdit, setKategoriEdit] = useState(null);
  const [kategoriHapus, setKategoriHapus] = useState(null);
  const [pesanStatus, setPesanStatus] = useState("");

  const {
    total = 0,
    page = 1,
    limit = LIMIT_KATEGORI,
    totalPages = 1,
  } = meta ?? {};

  useEffect(() => {
    if (!pesanStatus) return;
    const timer = setTimeout(() => {
      setPesanStatus("");
    }, DURASI_NOTIFIKASI_MS);
    return () => clearTimeout(timer);
  }, [pesanStatus]);

  function bukaTambah() {
    setKategoriEdit(null);
    setFormTerbuka(true);
  }

  function bukaEdit(kategori) {
    setKategoriEdit(kategori);
    setFormTerbuka(true);
  }

  function tutupForm() {
    setFormTerbuka(false);
    setKategoriEdit(null);
  }

  function bukaHapus(kategori) {
    setKategoriHapus(kategori);
  }

  function tutupHapus() {
    setKategoriHapus(null);
  }

  function handleSaved(pesan) {
    tutupForm();
    setPesanStatus(pesan);
    startRefresh(() => {
      router.refresh();
    });
  }

  function handleDeleted(pesan) {
    tutupHapus();
    setPesanStatus(pesan);
    const mundurHalaman = data.length === 1 && page > 1;
    startRefresh(() => {
      if (mundurHalaman) {
        router.replace(hrefKategori({ cari, status, sort, page: page - 1 }), {
          scroll: false,
        });
      } else {
        router.refresh();
      }
    });
  }

  return (
    <div className="flex flex-col gap-4 pb-20 md:pb-0">
      {/* Header Halaman */}
      <header className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0 space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Kategori Produk
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola kelompok produk beserta urutan tampilnya di navigasi katalog.
          </p>
        </div>

        <Button
          type="button"
          onClick={bukaTambah}
          className={cn(CONTROL, "hidden shrink-0 px-4 md:inline-flex")}
        >
          <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
          Tambah Kategori
        </Button>
      </header>

      {/* Banner Notifikasi Sukses */}
      {pesanStatus && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-xl border border-secondary/25 bg-secondary-tint px-4 py-2.5 text-sm font-medium text-secondary"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <CheckCircle2
              size={18}
              strokeWidth={1.75}
              aria-hidden="true"
              className="shrink-0"
            />
            <p className="min-w-0 break-words">{pesanStatus}</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setPesanStatus("")}
            aria-label="Tutup notifikasi"
            className={cn(
              CONTROL,
              "-mr-1.5 size-11 shrink-0 rounded-lg text-secondary hover:bg-secondary/10 hover:text-secondary",
            )}
          >
            <X size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>
      )}

      {/* Ringkasan KPI */}
      <CategoryKpiCards summary={summary} />

      {/* Toolbar Pencarian, Urutkan & Filter */}
      <CategorySearch
        cari={cari}
        status={status}
        sort={sort}
        summary={summary}
      />

      {/* Daftar Kategori + Paginasi */}
      <section
        aria-label="Daftar kategori"
        aria-busy={isRefreshing || undefined}
        className={cn(
          "flex flex-col gap-3 transition-opacity md:gap-4",
          isRefreshing && "opacity-70",
        )}
      >
        {data.length === 0 ? (
          <CategoryEmptyState
            cari={cari}
            status={status}
            onTambah={bukaTambah}
          />
        ) : (
          <>
            <CategoryTable
              data={data}
              page={page}
              limit={limit}
              onEdit={bukaEdit}
              onDelete={bukaHapus}
            />
            <CategoryCardList
              data={data}
              onEdit={bukaEdit}
              onDelete={bukaHapus}
            />
            <CategoryPagination
              total={total}
              page={page}
              limit={limit}
              totalPages={totalPages}
              cari={cari}
              status={status}
              sort={sort}
            />
          </>
        )}
      </section>

      {/* FAB Tambah Kategori (Mobile) */}
      <Button
        type="button"
        size="icon"
        onClick={bukaTambah}
        title="Tambah Kategori"
        aria-label="Tambah kategori baru"
        className={cn(
          CONTROL,
          "fixed right-4 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-20 size-14 rounded-full bg-primary text-primary-foreground shadow-sheet hover:bg-primary-hover md:hidden",
        )}
      >
        <Plus size={24} strokeWidth={2} aria-hidden="true" />
      </Button>

      {/* Modal Tambah / Edit Kategori */}
      {formTerbuka && (
        <CategoryFormModal
          open
          kategori={kategoriEdit}
          urutanBerikutnya={urutanBerikutnya}
          onClose={tutupForm}
          onSaved={handleSaved}
        />
      )}

      {/* Dialog Konfirmasi Hapus */}
      {kategoriHapus && (
        <DeleteConfirmDialog
          open
          kategori={kategoriHapus}
          onClose={tutupHapus}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  );
}
