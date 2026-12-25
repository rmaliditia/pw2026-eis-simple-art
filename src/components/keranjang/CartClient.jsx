"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ShoppingBag } from "lucide-react";
import { formatRupiah } from "@/lib/format";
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
import CartItemCard from "@/components/keranjang/CartItemCard";

export default function CartClient({ initialItems = [] }) {
  const [items, setItems] = useState(initialItems);
  const [updatingId, setUpdatingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const totalBarang = items.reduce((sum, item) => sum + item.jumlah, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + (item.produk?.harga ?? 0) * item.jumlah,
    0,
  );
  const hasStockIssue = items.some(
    (item) =>
      !item.produk ||
      !item.produk.isAktif ||
      item.produk.stok <= 0 ||
      item.jumlah > item.produk.stok,
  );
  const isCheckoutBlocked = hasStockIssue || Boolean(updatingId);

  async function handleChangeQty(itemId, nextQty) {
    setErrorMessage("");
    setUpdatingId(itemId);
    try {
      const res = await fetch(`/api/keranjang/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jumlah: nextQty }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMessage(json.error || "Gagal memperbarui jumlah item.");
        return;
      }
      setItems((prev) =>
        prev.map((item) => (item.id === itemId ? json.data : item)),
      );
    } catch {
      setErrorMessage("Koneksi terganggu. Silakan coba lagi.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setErrorMessage("");
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/keranjang/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMessage(json.error || "Gagal menghapus item keranjang.");
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch {
      setErrorMessage("Koneksi terganggu. Silakan coba lagi.");
    } finally {
      setIsDeleting(false);
    }
  }

  if (items.length === 0) {
    return (
      <Card className="bg-surface border border-border-warm rounded-xl ring-0 py-0 max-w-lg mx-auto my-6">
        <CardContent className="p-8 flex flex-col items-center text-center gap-4">
          <div className="size-14 rounded-full bg-storefront border border-border-warm flex items-center justify-center text-muted-foreground">
            <ShoppingBag
              className="size-7"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <h2 className="text-lg font-semibold text-foreground">
              Keranjang belanjamu masih kosong
            </h2>
            <p className="text-sm text-muted-foreground">
              Yuk, lihat koleksi rajutan handmade dan alat merajut kami.
            </p>
          </div>
          <Button
            nativeButton={false}
            render={<Link href="/katalog" />}
            className="min-h-12 px-6 text-sm font-semibold"
          >
            Jelajahi Katalog
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {errorMessage && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-danger bg-danger-tint px-4 py-3 text-sm font-medium text-danger flex items-center gap-2"
        >
          <AlertCircle
            className="size-4 shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        <section
          aria-label="Daftar barang di keranjang"
          className="lg:col-span-8 flex flex-col gap-3"
        >
          {items.map((item) => (
            <CartItemCard
              key={item.id}
              item={item}
              isUpdating={updatingId === item.id}
              onChangeQty={handleChangeQty}
              onRequestDelete={setDeleteTarget}
            />
          ))}
        </section>

        <aside className="lg:col-span-4 lg:sticky lg:top-28">
          <Card className="bg-surface border border-border-warm rounded-xl ring-0 py-0">
            <CardContent className="p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm text-muted-foreground tabular-nums">
                  Subtotal ({totalBarang} barang)
                </span>
                <span className="text-base font-semibold text-foreground tabular-nums">
                  {formatRupiah(subtotal)}
                </span>
              </div>
              <p className="text-xs font-medium text-muted-foreground">
                Ongkos kirim dihitung di langkah Checkout sesuai provinsi
                tujuan.
              </p>
              {isCheckoutBlocked ? (
                <Button
                  type="button"
                  disabled
                  className="hidden lg:flex w-full h-12 text-sm font-semibold"
                >
                  Lanjut ke Checkout
                </Button>
              ) : (
                <Button
                  nativeButton={false}
                  render={<Link href="/checkout" />}
                  className="hidden lg:flex w-full h-12 text-sm font-semibold"
                >
                  Lanjut ke Checkout
                </Button>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>

      {/* Sticky Bottom Action Bar khusus Mobile */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-border-warm px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-xs font-medium text-muted-foreground">
            Total Sementara
          </span>
          <span className="text-lg font-bold text-foreground tabular-nums">
            {formatRupiah(subtotal)}
          </span>
        </div>
        {isCheckoutBlocked ? (
          <Button
            type="button"
            disabled
            className="h-12 px-5 text-sm font-semibold shrink-0"
          >
            Lanjut ke Checkout
          </Button>
        ) : (
          <Button
            nativeButton={false}
            render={<Link href="/checkout" />}
            className="h-12 px-5 text-sm font-semibold shrink-0"
          >
            Lanjut ke Checkout
          </Button>
        )}
      </div>

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleteTarget(null);
        }}
      >
        <DialogContent className="bg-surface border border-border-warm">
          <DialogHeader>
            <DialogTitle>Hapus dari keranjang?</DialogTitle>
            <DialogDescription>
              {deleteTarget?.produk?.nama} akan dihapus dari keranjang
              belanjamu.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => setDeleteTarget(null)}
              className="min-h-11 border-border-control"
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
              className="min-h-11"
            >
              {isDeleting ? "Menghapus..." : "Ya, Hapus"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
