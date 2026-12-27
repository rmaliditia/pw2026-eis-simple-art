"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Minus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatRupiah } from "@/lib/format";
import TransactionStepper from "@/components/transaksi/TransactionStepper";
import CartItemCard from "./CartItemCard";

function isSelectableDefault(item) {
  return Boolean(item?.produk?.isAktif) && (item?.produk?.stok ?? 0) > 0;
}

export default function CartClient({ initialItems = [] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [selectedIds, setSelectedIds] = useState(
    () =>
      new Set(initialItems.filter(isSelectableDefault).map((item) => item.id)),
  );
  const [updatingIds, setUpdatingIds] = useState(() => new Set());
  const [deleteDialog, setDeleteDialog] = useState(null); // { mode: "single", item } | { mode: "bulk", ids: [] }
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [globalError, setGlobalError] = useState("");

  // Guard ref agar refresh server tidak menimpa state saat mutasi berlangsung
  const pendingMutationsRef = useRef(0);
  // Kunci per produkId agar 2 varian produk yang sama tidak PATCH paralel
  const pendingProdukIdsRef = useRef(new Set());
  // Melacak ID yang sudah pernah dikenal agar pilihan uncheck manual tidak tertimpa saat router.refresh()
  const knownIdsRef = useRef(new Set(initialItems.map((item) => item.id)));

  useEffect(() => {
    if (pendingMutationsRef.current === 0) {
      setItems(initialItems);
      setSelectedIds((prev) => {
        const next = new Set();
        const incomingIds = new Set(initialItems.map((item) => item.id));

        for (const id of prev) {
          if (incomingIds.has(id)) {
            next.add(id);
          }
        }

        for (const item of initialItems) {
          if (!knownIdsRef.current.has(item.id) && isSelectableDefault(item)) {
            next.add(item.id);
          }
        }

        knownIdsRef.current = incomingIds;
        return next;
      });
    }
  }, [initialItems]);

  const {
    qtyByProdukId,
    selectedItems,
    selectedTotalBarang,
    selectedSubtotal,
    selectedStockIssueCount,
    hasSelectedStockIssue,
  } = useMemo(() => {
    const allQtyMap = new Map();
    const selectedQtyMap = new Map();
    const checkedItems = [];
    let barang = 0;
    let total = 0;

    for (const item of items) {
      const qty = typeof item?.jumlah === "number" ? item.jumlah : 0;
      if (item?.produkId) {
        allQtyMap.set(item.produkId, (allQtyMap.get(item.produkId) ?? 0) + qty);
      }

      if (selectedIds.has(item.id)) {
        checkedItems.push(item);
        const harga =
          typeof item?.produk?.harga === "number" ? item.produk.harga : 0;

        barang += qty;
        if (item?.produk?.isAktif) {
          total += harga * qty;
        }
        if (item?.produkId) {
          selectedQtyMap.set(
            item.produkId,
            (selectedQtyMap.get(item.produkId) ?? 0) + qty,
          );
        }
      }
    }

    let issues = 0;
    for (const item of checkedItems) {
      const produk = item?.produk;
      const stok = typeof produk?.stok === "number" ? produk.stok : 0;
      const totalSelectedForProduk = item?.produkId
        ? (selectedQtyMap.get(item.produkId) ?? 0)
        : 0;

      const isUnavailable = !produk || !produk.isAktif;
      const isOutOfStock = !isUnavailable && stok <= 0;
      const isOverStock =
        !isUnavailable && !isOutOfStock && totalSelectedForProduk > stok;

      if (isUnavailable || isOutOfStock || isOverStock) {
        issues += 1;
      }
    }

    return {
      qtyByProdukId: allQtyMap,
      selectedItems: checkedItems,
      selectedTotalBarang: barang,
      selectedSubtotal: total,
      selectedStockIssueCount: issues,
      hasSelectedStockIssue: issues > 0,
    };
  }, [items, selectedIds]);

  const updatingProdukIds = useMemo(() => {
    const set = new Set();
    for (const item of items) {
      if (updatingIds.has(item.id) && item.produkId) {
        set.add(item.produkId);
      }
    }
    return set;
  }, [items, updatingIds]);

  const selectedCount = selectedItems.length;
  const isAllSelected = items.length > 0 && selectedCount === items.length;
  const isPartiallySelected = selectedCount > 0 && selectedCount < items.length;

  const isAnyUpdating = updatingIds.size > 0;
  const isCheckoutBlocked =
    selectedCount === 0 || hasSelectedStockIssue || isAnyUpdating || isDeleting;

  const checkoutHref = useMemo(() => {
    if (selectedItems.length === 0) return "/checkout";
    const encodedIds = selectedItems
      .map((item) => encodeURIComponent(item.id))
      .join(",");
    return `/checkout?items=${encodedIds}`;
  }, [selectedItems]);

  const checkoutBlockMessage = useMemo(() => {
    if (isDeleting) {
      return "Menunggu penghapusan produk selesai...";
    }
    if (isAnyUpdating) {
      return "Menunggu pembaruan keranjang selesai...";
    }
    if (selectedCount === 0) {
      return "Pilih minimal 1 produk untuk melanjutkan ke pengiriman.";
    }
    if (hasSelectedStockIssue) {
      return `Periksa ${selectedStockIssueCount} produk terpilih yang stoknya bermasalah sebelum lanjut ke pengiriman.`;
    }
    return null;
  }, [
    hasSelectedStockIssue,
    isAnyUpdating,
    isDeleting,
    selectedCount,
    selectedStockIssueCount,
  ]);

  function handleBack() {
    if (
      typeof window !== "undefined" &&
      window.history.length > 1 &&
      document.referrer.startsWith(window.location.origin)
    ) {
      router.back();
      return;
    }
    router.push("/katalog");
  }

  function handleToggleSelect(itemId) {
    if (isDeleting) return;
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  }

  function handleToggleSelectAll() {
    if (isDeleting || items.length === 0) return;
    if (isAllSelected) {
      setSelectedIds(new Set());
      return;
    }
    setSelectedIds(new Set(items.map((item) => item.id)));
  }

  async function handleUpdateQuantity(targetItem, nextQty) {
    if (!targetItem?.id || !Number.isInteger(nextQty) || nextQty < 1) return;
    if (isDeleting) return;

    const lockKey = targetItem.produkId ?? targetItem.id;
    if (pendingProdukIdsRef.current.has(lockKey)) return;

    setGlobalError("");
    pendingMutationsRef.current += 1;
    pendingProdukIdsRef.current.add(lockKey);
    setUpdatingIds((prev) => {
      const next = new Set(prev);
      next.add(targetItem.id);
      return next;
    });

    try {
      const response = await fetch(`/api/keranjang/${targetItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jumlah: nextQty }),
      });

      if (response.status === 401) {
        router.push("/masuk?returnTo=/keranjang");
        return;
      }

      const payload = await response.json().catch(() => ({}));

      if (response.status === 404) {
        setItems((prev) => prev.filter((item) => item.id !== targetItem.id));
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.delete(targetItem.id);
          return next;
        });
        setGlobalError(
          payload?.error || "Item ini sudah tidak ada di keranjangmu.",
        );
        router.refresh();
        return;
      }

      if (!response.ok) {
        setGlobalError(
          payload?.error || "Gagal memperbarui jumlah item. Silakan coba lagi.",
        );
        router.refresh();
        return;
      }

      if (payload?.data) {
        setItems((prev) =>
          prev.map((item) => (item.id === targetItem.id ? payload.data : item)),
        );
      }
      router.refresh();
    } catch {
      setGlobalError(
        "Koneksi terganggu saat memperbarui jumlah item. Silakan coba lagi.",
      );
    } finally {
      pendingMutationsRef.current = Math.max(
        0,
        pendingMutationsRef.current - 1,
      );
      pendingProdukIdsRef.current.delete(lockKey);
      setUpdatingIds((prev) => {
        const next = new Set(prev);
        next.delete(targetItem.id);
        return next;
      });
    }
  }

  function handleRequestDeleteSingle(item) {
    if (isDeleting || isAnyUpdating) return;
    setDeleteError("");
    setDeleteDialog({ mode: "single", item });
  }

  function handleRequestDeleteBulk() {
    if (isDeleting || isAnyUpdating || selectedCount === 0) return;
    setDeleteError("");
    setDeleteDialog({
      mode: "bulk",
      ids: selectedItems.map((item) => item.id),
    });
  }

  async function handleConfirmDelete() {
    if (!deleteDialog || isDeleting) return;

    setDeleteError("");
    setGlobalError("");
    pendingMutationsRef.current += 1;
    setIsDeleting(true);

    try {
      if (deleteDialog.mode === "single") {
        const targetId = deleteDialog.item.id;
        const response = await fetch(`/api/keranjang/${targetId}`, {
          method: "DELETE",
        });

        if (response.status === 401) {
          router.push("/masuk?returnTo=/keranjang");
          return;
        }

        const payload = await response.json().catch(() => ({}));

        if (response.status === 404) {
          setItems((prev) => prev.filter((item) => item.id !== targetId));
          setSelectedIds((prev) => {
            const next = new Set(prev);
            next.delete(targetId);
            return next;
          });
          setDeleteDialog(null);
          setGlobalError(
            payload?.error || "Item tersebut sudah dihapus sebelumnya.",
          );
          router.refresh();
          return;
        }

        if (!response.ok) {
          setDeleteError(
            payload?.error ||
              "Gagal menghapus item dari keranjang. Silakan coba lagi.",
          );
          return;
        }

        setItems((prev) => prev.filter((item) => item.id !== targetId));
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.delete(targetId);
          return next;
        });
        setDeleteDialog(null);
        router.refresh();
        return;
      }

      // Bulk delete ("Hapus Terpilih")
      const targetIds = deleteDialog.ids;
      const response = await fetch("/api/keranjang", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: targetIds }),
      });

      if (response.status === 401) {
        router.push("/masuk?returnTo=/keranjang");
        return;
      }

      const payload = await response.json().catch(() => ({}));

      if (!response.ok && response.status !== 404) {
        setDeleteError(
          payload?.error ||
            "Gagal menghapus produk terpilih. Silakan coba lagi.",
        );
        return;
      }

      const deletedSet = new Set(
        Array.isArray(payload?.data?.deletedIds)
          ? payload.data.deletedIds
          : targetIds,
      );

      setItems((prev) => prev.filter((item) => !deletedSet.has(item.id)));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (const id of deletedSet) {
          next.delete(id);
        }
        return next;
      });
      setDeleteDialog(null);
      router.refresh();
    } catch {
      setDeleteError(
        "Koneksi terganggu saat menghapus produk. Silakan coba lagi.",
      );
    } finally {
      pendingMutationsRef.current = Math.max(
        0,
        pendingMutationsRef.current - 1,
      );
      setIsDeleting(false);
    }
  }

  return (
    <div className="min-h-screen bg-storefront">
      {/* Header Fokus Khusus Keranjang (Tanpa Logo Ei's Simple Art & Search) */}
      <header className="sticky top-0 z-30 w-full border-b border-border-warm bg-surface/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6 lg:px-8">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleBack}
            aria-label="Kembali ke halaman sebelumnya"
            className="min-h-11 min-w-11 shrink-0 rounded-lg text-foreground hover:bg-storefront focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <ArrowLeft
              className="h-5 w-5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Button>

          <h1 className="flex min-w-0 items-baseline gap-1.5 text-lg font-semibold text-foreground sm:text-xl">
            <span className="truncate">Keranjang Belanja</span>
            <span className="shrink-0 text-sm font-normal tabular-nums text-muted-foreground sm:text-base">
              ({items.length} Produk)
            </span>
          </h1>
        </div>
      </header>

      {/* Progress Bar 4 Langkah */}
      <TransactionStepper activeStep={1} />

      <main className="mx-auto max-w-6xl px-4 py-5 pb-8 sm:px-6 lg:px-8 lg:py-8 lg:pb-12">
        {items.length === 0 ? (
          <Card className="rounded-xl border border-border-warm bg-surface py-0 ring-0">
            <CardContent className="flex flex-col items-center gap-4 px-6 py-12 text-center sm:py-16">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-storefront text-muted-foreground">
                <ShoppingBag
                  className="h-10 w-10"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </div>

              <div className="max-w-sm space-y-1.5">
                <h2 className="text-lg font-semibold text-foreground">
                  Keranjang Belanjamu Masih Kosong
                </h2>
                <p className="text-sm text-muted-foreground">
                  Yuk, lihat koleksi rajutan dan alat merajut pilihan kami di
                  katalog Ei&apos;s Simple Art.
                </p>
              </div>

              <Button
                render={<Link href="/katalog" />}
                nativeButton={false}
                className="mt-2 min-h-11 rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                Jelajahi Katalog
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {/* Banner Error Global */}
            {globalError && (
              <div
                role="alert"
                className="flex items-start justify-between gap-3 rounded-xl border border-danger bg-danger-tint px-4 py-3 text-sm text-danger"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <p className="leading-relaxed">{globalError}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setGlobalError("")}
                  aria-label="Tutup pesan error"
                  className="-m-2 flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-danger transition-colors hover:bg-surface/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                >
                  <X
                    className="h-4 w-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>
              </div>
            )}

            {/* Layout Utama: Daftar Produk + Ringkasan Belanja Sticky Desktop */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <section
                aria-label="Daftar produk di keranjang"
                className="space-y-3 lg:col-span-8"
              >
                {/* Bar Aksi: Pilih Semua & Hapus Terpilih */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-border-warm bg-surface px-3 py-1.5 sm:px-4">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={
                      isAllSelected
                        ? true
                        : isPartiallySelected
                          ? "mixed"
                          : false
                    }
                    disabled={isDeleting}
                    onClick={handleToggleSelectAll}
                    className="-ml-2 inline-flex min-h-11 items-center gap-2.5 rounded-lg px-2 text-sm font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border-2 transition-colors ${
                        isAllSelected || isPartiallySelected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border-control bg-surface text-transparent"
                      }`}
                    >
                      {isPartiallySelected ? (
                        <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
                      ) : (
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                      )}
                    </span>
                    <span>
                      Pilih Semua ({selectedCount}/{items.length})
                    </span>
                  </button>

                  <Button
                    type="button"
                    variant="ghost"
                    disabled={
                      selectedCount === 0 || isAnyUpdating || isDeleting
                    }
                    onClick={handleRequestDeleteBulk}
                    className="min-h-11 gap-1.5 rounded-lg px-3 text-sm font-medium text-danger hover:bg-danger-tint hover:text-danger focus-visible:ring-2 focus-visible:ring-focus-ring disabled:opacity-40"
                  >
                    <Trash2
                      className="h-4 w-4 shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>
                      Hapus Terpilih
                      {selectedCount > 0 ? ` (${selectedCount})` : ""}
                    </span>
                  </Button>
                </div>

                {/* Daftar Kartu Produk */}
                {items.map((item) => {
                  const totalQtyForProduk = item?.produkId
                    ? (qtyByProdukId.get(item.produkId) ?? item.jumlah)
                    : item.jumlah;
                  const isItemUpdating = updatingIds.has(item.id);
                  const isProdukLocked =
                    Boolean(item?.produkId) &&
                    updatingProdukIds.has(item.produkId) &&
                    !isItemUpdating;

                  return (
                    <CartItemCard
                      key={item.id}
                      item={item}
                      isSelected={selectedIds.has(item.id)}
                      totalQtyForProduk={totalQtyForProduk}
                      isUpdating={isItemUpdating}
                      isProdukLocked={isProdukLocked}
                      isDeleting={isDeleting}
                      onToggleSelect={handleToggleSelect}
                      onUpdateQuantity={handleUpdateQuantity}
                      onRequestDelete={handleRequestDeleteSingle}
                    />
                  );
                })}
              </section>

              {/* Sidebar Ringkasan Belanja (Sticky Desktop) */}
              <aside className="hidden lg:col-span-4 lg:sticky lg:top-20 lg:block lg:self-start">
                <Card className="rounded-xl border border-border-warm bg-surface py-0 ring-0 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
                  <CardContent className="space-y-4 p-5">
                    <h2 className="text-base font-semibold text-foreground">
                      Ringkasan Belanja
                    </h2>

                    <div className="space-y-2.5 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-muted-foreground">
                          Produk Dipilih
                        </span>
                        <span className="font-medium tabular-nums text-foreground">
                          {selectedCount} produk ({selectedTotalBarang} barang)
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span className="font-medium tabular-nums text-foreground">
                          {formatRupiah(selectedSubtotal)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-muted-foreground">
                          Ongkos Kirim
                        </span>
                        <span className="text-right text-xs text-muted-foreground">
                          Dihitung di langkah berikutnya
                        </span>
                      </div>
                    </div>

                    <div className="flex items-baseline justify-between gap-2 border-t border-border-warm pt-3.5">
                      <span className="text-sm font-medium text-foreground">
                        Total Sementara
                      </span>
                      <span className="text-lg font-semibold tabular-nums text-primary">
                        {formatRupiah(selectedSubtotal)}
                      </span>
                    </div>

                    {checkoutBlockMessage && (
                      <div
                        role="status"
                        className={`flex items-start gap-2 rounded-lg px-3 py-2 text-xs leading-relaxed ${
                          hasSelectedStockIssue
                            ? "bg-warning-bg text-warning-text"
                            : "bg-storefront text-muted-foreground"
                        }`}
                      >
                        {hasSelectedStockIssue ? (
                          <AlertTriangle
                            className="mt-0.5 h-4 w-4 shrink-0"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        ) : isAnyUpdating || isDeleting ? (
                          <Loader2
                            className="mt-0.5 h-4 w-4 shrink-0 animate-spin"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        ) : (
                          <AlertCircle
                            className="mt-0.5 h-4 w-4 shrink-0"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        )}
                        <span>{checkoutBlockMessage}</span>
                      </div>
                    )}

                    {isCheckoutBlocked ? (
                      <Button
                        type="button"
                        disabled
                        className="min-h-12 w-full rounded-lg bg-primary text-sm font-medium text-primary-foreground opacity-50"
                      >
                        Lanjut ke Pengiriman
                        <ArrowRight
                          className="ml-2 h-4 w-4"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </Button>
                    ) : (
                      <Button
                        render={<Link href={checkoutHref} />}
                        nativeButton={false}
                        className="min-h-12 w-full rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-focus-ring"
                      >
                        Lanjut ke Pengiriman ({selectedCount})
                        <ArrowRight
                          className="ml-2 h-4 w-4"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </aside>
            </div>
          </div>
        )}
      </main>

      {/* Sticky Bottom Action Bar (Mobile) */}
      {items.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border-warm bg-surface px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(45,42,38,0.06)] lg:hidden">
          {checkoutBlockMessage && (
            <p
              role="status"
              className={`mb-2 flex items-center gap-1.5 text-xs leading-snug ${
                hasSelectedStockIssue
                  ? "text-warning-text"
                  : "text-muted-foreground"
              }`}
            >
              {hasSelectedStockIssue ? (
                <AlertTriangle
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              ) : isAnyUpdating || isDeleting ? (
                <Loader2
                  className="h-3.5 w-3.5 shrink-0 animate-spin"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              ) : (
                <AlertCircle
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              )}
              <span>{checkoutBlockMessage}</span>
            </p>
          )}

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="block text-xs text-muted-foreground">
                Total ({selectedTotalBarang} barang)
              </span>
              <span className="block text-base font-semibold tabular-nums text-foreground">
                {formatRupiah(selectedSubtotal)}
              </span>
            </div>

            {isCheckoutBlocked ? (
              <Button
                type="button"
                disabled
                className="min-h-12 shrink-0 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground opacity-50"
              >
                Lanjut ke Pengiriman
              </Button>
            ) : (
              <Button
                render={<Link href={checkoutHref} />}
                nativeButton={false}
                className="min-h-12 shrink-0 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-focus-ring"
              >
                Lanjutkan ({selectedCount})
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Dialog Konfirmasi Hapus (Tunggal & Hapus Terpilih) */}
      <Dialog
        open={Boolean(deleteDialog)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setDeleteDialog(null);
            setDeleteError("");
          }
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="rounded-xl border border-border-warm bg-surface p-6 sm:max-w-md"
        >
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-foreground">
              {deleteDialog?.mode === "bulk"
                ? `Hapus ${deleteDialog.ids.length} Produk Terpilih?`
                : "Hapus Produk dari Keranjang?"}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {deleteDialog?.mode === "bulk" ? (
                <>
                  Sebanyak {deleteDialog.ids.length} produk yang kamu centang
                  akan dihapus dari keranjang belanja.
                </>
              ) : (
                <>
                  {deleteDialog?.item?.produk?.nama
                    ? `“${deleteDialog.item.produk.nama}”`
                    : "Item ini"}{" "}
                  {deleteDialog?.item?.pilihanWarna
                    ? `(warna ${deleteDialog.item.pilihanWarna}) `
                    : ""}
                  akan dihapus dari keranjang belanjamu.
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {deleteError && (
            <p
              role="alert"
              className="rounded-lg bg-danger-tint px-3 py-2 text-xs text-danger"
            >
              {deleteError}
            </p>
          )}

          <DialogFooter className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => {
                setDeleteDialog(null);
                setDeleteError("");
              }}
              className="min-h-11 rounded-lg border-border-control bg-surface px-4 text-sm font-medium text-foreground hover:bg-storefront focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              Batal
            </Button>

            <Button
              type="button"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
              className="min-h-11 rounded-lg bg-danger px-4 text-sm font-medium text-white hover:bg-danger/90 focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              {isDeleting ? (
                <>
                  <Loader2
                    className="mr-2 h-4 w-4 animate-spin"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  Menghapus...
                </>
              ) : (
                "Ya, Hapus"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
