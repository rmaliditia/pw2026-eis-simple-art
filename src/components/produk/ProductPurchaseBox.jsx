"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";

const MAX_CATATAN_CUSTOM = 200;

export default function ProductPurchaseBox({
  produk,
  isAuthenticated = false,
  waNumber = "",
}) {
  const router = useRouter();
  const colors = Array.isArray(produk?.pilihanWarna) ? produk.pilihanWarna : [];
  const isAlatBahan = produk?.kategori?.slug === "alat-dan-bahan" || !produk?.isHandmade;
  const showCustom = Boolean(produk?.bisaCustom && !isAlatBahan);
  const isOutOfStock = Number(produk?.stok ?? 0) <= 0;
  const maxQty = Math.max(1, Number(produk?.stok ?? 1));

  const [selectedColor, setSelectedColor] = useState(colors[0] ?? "");
  const [catatanCustom, setCatatanCustom] = useState("");
  const [jumlah, setJumlah] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const returnTo = `/produk/${produk?.slug ?? ""}`;

  function handleDecrease() {
    setJumlah((prev) => Math.max(1, prev - 1));
  }

  function handleIncrease() {
    setJumlah((prev) => Math.min(maxQty, prev + 1));
  }

  async function handleAddToCart() {
    setFeedback(null);

    if (!isAuthenticated) {
      router.push(`/masuk?returnTo=${encodeURIComponent(returnTo)}`);
      return;
    }

    if (isOutOfStock) {
      setFeedback({
        type: "error",
        text: showCustom
          ? "Slot pengerjaan sedang penuh / stok habis."
          : "Stok produk sedang habis.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/keranjang", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          produkId: produk.id,
          jumlah,
          pilihanWarna: colors.length > 0 ? selectedColor : "",
          catatanCustom: showCustom ? catatanCustom.trim().slice(0, MAX_CATATAN_CUSTOM) : "",
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.status === 401) {
        router.push(`/masuk?returnTo=${encodeURIComponent(returnTo)}`);
        return;
      }

      if (!response.ok) {
        setFeedback({
          type: "error",
          text: data?.message || data?.error || "Gagal menambahkan ke keranjang.",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: "Produk berhasil ditambahkan ke keranjang.",
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi gangguan jaringan. Coba lagi ya.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  function buildWhatsAppUrl() {
    const cleanPhone = String(waNumber || "").replace(/\D/g, "");
    const lines = [
      `Halo Ei's Simple Art, saya ingin tanya pesanan custom untuk *${produk?.nama}* (${formatRupiah(produk?.harga)}).`,
    ];
    if (selectedColor) lines.push(`Pilihan warna: ${selectedColor}`);
    if (catatanCustom.trim()) lines.push(`Catatan custom: ${catatanCustom.trim()}`);
    lines.push(`Jumlah: ${jumlah}`);
    const text = encodeURIComponent(lines.join("\n"));
    return cleanPhone ? `https://wa.me/${cleanPhone}?text=${text}` : `https://wa.me/?text=${text}`;
  }

  return (
    <div className="space-y-4 rounded-xl border border-[var(--border-warm)] bg-white p-4">
      {colors.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[var(--text-primary)]">Pilihan Warna / Varian</span>
            <span className="text-[var(--text-muted)]">{selectedColor}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => {
              const active = color === selectedColor;
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  aria-pressed={active}
                  className={`min-h-10 rounded-lg border px-3 text-xs font-medium transition-colors ${
                    active
                      ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                      : "border-[var(--border-warm)] bg-white text-[var(--text-primary)] hover:border-[var(--primary)]"
                  }`}
                >
                  {color}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {showCustom && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="catatan-custom" className="font-medium text-[var(--text-primary)]">
              Catatan Custom (opsional)
            </label>
            <span className="tabular-nums text-[var(--text-muted)]">
              {catatanCustom.length}/{MAX_CATATAN_CUSTOM}
            </span>
          </div>
          <textarea
            id="catatan-custom"
            rows={3}
            maxLength={MAX_CATATAN_CUSTOM}
            value={catatanCustom}
            onChange={(e) => setCatatanCustom(e.target.value)}
            placeholder="Contoh: ganti warna pita jadi cream, tambah inisial R"
            className="w-full rounded-lg border border-[var(--border-warm)] bg-white px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--primary)]"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex h-11 items-center rounded-lg border border-[var(--border-warm)]">
          <button
            type="button"
            onClick={handleDecrease}
            disabled={jumlah <= 1 || isOutOfStock || submitting}
            aria-label="Kurangi jumlah"
            className="flex h-full w-10 items-center justify-center text-[var(--text-primary)] disabled:opacity-40"
          >
            <Minus className="size-4" />
          </button>
          <span className="min-w-10 text-center text-sm font-medium tabular-nums">
            {jumlah}
          </span>
          <button
            type="button"
            onClick={handleIncrease}
            disabled={jumlah >= maxQty || isOutOfStock || submitting}
            aria-label="Tambah jumlah"
            className="flex h-full w-10 items-center justify-center text-[var(--text-primary)] disabled:opacity-40"
          >
            <Plus className="size-4" />
          </button>
        </div>

        <Button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock || submitting}
          className="min-h-11 flex-1"
        >
          <ShoppingBag className="size-4" />
          {submitting
            ? "Menyimpan..."
            : isOutOfStock
              ? showCustom
                ? "Slot Penuh"
                : "Stok Habis"
              : produk?.estimasiHariPo
                ? "Pesan Pre-Order"
                : "Tambah ke Keranjang"}
        </Button>
      </div>

      {showCustom && (
        <Button
          type="button"
          variant="outline"
          nativeButton={false}
          render={
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
            />
          }
          className="min-h-11 w-full"
        >
          <MessageCircle className="size-4" />
          Tanya Slot Custom via WhatsApp
        </Button>
      )}

      {feedback && (
        <p
          role="status"
          className={`text-xs font-medium ${
            feedback.type === "error" ? "text-[var(--danger)]" : "text-[var(--secondary)]"
          }`}
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
}
