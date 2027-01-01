"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Loader2,
  MessageCircle,
  Minus,
  PenLine,
  Plus,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";

const MAX_CATATAN_CUSTOM = 200;
const DEFAULT_WA_NUMBER = "6288270883456";
const SHEET_ANIMATION_MS = 220;

const SWATCH_MAP = [
  { keywords: ["terakota", "terracotta", "bata"], hex: "#C86D51", light: false },
  { keywords: ["sage"], hex: "#8FA895", light: false },
  { keywords: ["krem", "cream", "ivory", "broken white"], hex: "#F3EAD8", light: true },
  { keywords: ["putih", "white"], hex: "#FFFFFF", light: true },
  { keywords: ["hitam", "black"], hex: "#2D2A26", light: false },
  { keywords: ["abu", "grey", "gray"], hex: "#8C8C8C", light: false },
  { keywords: ["marun", "maroon"], hex: "#7F1D1D", light: false },
  { keywords: ["merah muda", "dusty", "pink"], hex: "#E4A0B7", light: true },
  { keywords: ["peach", "salem"], hex: "#F2B8A2", light: true },
  { keywords: ["merah", "red"], hex: "#B33535", light: false },
  { keywords: ["navy", "dongker"], hex: "#1E3A5F", light: false },
  { keywords: ["biru muda", "sky", "pastel blue"], hex: "#93C5FD", light: true },
  { keywords: ["biru", "blue", "denim"], hex: "#3B6E8C", light: false },
  { keywords: ["mint"], hex: "#98D8C8", light: true },
  { keywords: ["olive", "lumut"], hex: "#5C6B43", light: false },
  { keywords: ["hijau", "green"], hex: "#4A6855", light: false },
  { keywords: ["mustard", "kunyit"], hex: "#C8962E", light: false },
  { keywords: ["kuning", "yellow"], hex: "#EBC351", light: true },
  { keywords: ["lilac", "lavender"], hex: "#C4B5FD", light: true },
  { keywords: ["ungu", "purple"], hex: "#7C5295", light: false },
  { keywords: ["caramel", "milo", "mocca", "khaki", "beige"], hex: "#B68D65", light: false },
  { keywords: ["cokelat", "coklat", "brown"], hex: "#7A4F30", light: false },
  { keywords: ["oranye", "orange"], hex: "#D97736", light: false },
];

function resolveSwatchColor(label) {
  const normalized = String(label || "").toLowerCase();
  for (const item of SWATCH_MAP) {
    if (item.keywords.some((kw) => normalized.includes(kw))) {
      return item;
    }
  }
  return null;
}

export default function ProductPurchaseBox({
  produk,
  isAuthenticated = false,
  waNumber = DEFAULT_WA_NUMBER,
}) {
  const router = useRouter();

  const variants = Array.isArray(produk?.pilihanWarna)
    ? produk.pilihanWarna.filter(Boolean)
    : [];
  const isAlatBahan =
    produk?.kategori?.slug === "alat-dan-bahan" || !produk?.isHandmade;
  const showCustom = Boolean(produk?.bisaCustom && !isAlatBahan);
  const stok = Math.max(0, Number(produk?.stok ?? 0));
  const isOutOfStock = stok <= 0;
  const estimasiHariPo = Number(produk?.estimasiHariPo ?? 0) || null;
  const hargaSatuan = Number(produk?.harga ?? 0);

  const [selectedVariant, setSelectedVariant] = useState(variants[0] ?? "");
  const [isCustomOpen, setIsCustomOpen] = useState(false);
  const [catatanCustom, setCatatanCustom] = useState("");
  const [jumlah, setJumlah] = useState(isOutOfStock ? 0 : 1);
  const [submitting, setSubmitting] = useState(false);

  const [feedback, setFeedback] = useState(null);
  const [sheetError, setSheetError] = useState(null);

  const [isSheetMounted, setIsSheetMounted] = useState(false);
  const [isSheetVisible, setIsSheetVisible] = useState(false);
  const [dragOffsetY, setDragOffsetY] = useState(0);

  const closeTimerRef = useRef(null);
  const closeBtnRef = useRef(null);
  const lastTriggerRef = useRef(null);
  const dragStartYRef = useRef(null);

  const returnTo = `/produk/${produk?.slug ?? ""}`;
  const cleanPhone = String(waNumber || DEFAULT_WA_NUMBER).replace(/\D/g, "");
  const subtotal = isOutOfStock ? 0 : hargaSatuan * jumlah;

  const openSheet = useCallback(
    ({ preselectVariant, focusCustom = false } = {}) => {
      if (isOutOfStock) return;

      if (typeof preselectVariant === "string" && preselectVariant) {
        setSelectedVariant(preselectVariant);
      }
      if (focusCustom && showCustom) {
        setIsCustomOpen(true);
      }

      setSheetError(null);
      setFeedback(null);
      setDragOffsetY(0);
      lastTriggerRef.current = document.activeElement;

      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }

      setIsSheetMounted(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsSheetVisible(true);
        });
      });
    },
    [isOutOfStock, showCustom],
  );

  const closeSheet = useCallback(() => {
    if (submitting) return;
    setIsSheetVisible(false);
    setDragOffsetY(0);

    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setIsSheetMounted(false);
      closeTimerRef.current = null;
      if (
        lastTriggerRef.current &&
        typeof lastTriggerRef.current.focus === "function"
      ) {
        lastTriggerRef.current.focus();
      }
    }, SHEET_ANIMATION_MS);
  }, [submitting]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isSheetMounted) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 60);

    const handleKeyDown = (e) => {
      if (e.key === "Escape") closeSheet();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSheetMounted, closeSheet]);

  function handleSheetTouchStart(e) {
    if (e.touches.length !== 1) return;
    dragStartYRef.current = e.touches[0].clientY;
  }

  function handleSheetTouchMove(e) {
    if (dragStartYRef.current === null) return;
    const deltaY = e.touches[0].clientY - dragStartYRef.current;
    if (deltaY > 0) {
      setDragOffsetY(Math.min(deltaY, 260));
    }
  }

  function handleSheetTouchEnd() {
    if (dragStartYRef.current === null) return;
    dragStartYRef.current = null;
    if (dragOffsetY > 90) {
      closeSheet();
    } else {
      setDragOffsetY(0);
    }
  }

  function handleSelectVariant(variant) {
    setSelectedVariant(variant);
    if (sheetError) setSheetError(null);
  }

  function handleDecrease() {
    if (isOutOfStock) return;
    setJumlah((prev) => Math.max(1, prev - 1));
    if (sheetError) setSheetError(null);
  }

  function handleIncrease() {
    if (isOutOfStock) return;
    setJumlah((prev) => Math.min(stok, prev + 1));
    if (sheetError) setSheetError(null);
  }

  function buildWhatsAppUrl({ isSlotInquiry = false } = {}) {
    const lines = [
      isSlotInquiry
        ? `Halo Ei's Simple Art, saya ingin menanyakan slot pengerjaan untuk *${produk?.nama}* (${formatRupiah(produk?.harga)}).`
        : `Halo Ei's Simple Art, saya ingin diskusi pesanan custom untuk *${produk?.nama}* (${formatRupiah(produk?.harga)}).`,
    ];
    if (selectedVariant) {
      lines.push(
        `${isAlatBahan ? "Varian" : "Pilihan warna"}: ${selectedVariant}`,
      );
    }
    if (showCustom && isCustomOpen && catatanCustom.trim()) {
      lines.push(`Catatan custom: ${catatanCustom.trim()}`);
    }
    if (!isSlotInquiry && jumlah > 0) {
      lines.push(`Jumlah: ${jumlah}`);
    }

    const text = encodeURIComponent(lines.join("\n"));
    return cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${text}`
      : `https://wa.me/?text=${text}`;
  }

  async function handleConfirmAddToCart() {
    setSheetError(null);

    if (!isAuthenticated) {
      router.push(`/masuk?returnTo=${encodeURIComponent(returnTo)}`);
      return;
    }

    if (isOutOfStock) {
      setSheetError(
        showCustom
          ? "Slot pengerjaan sedang penuh / stok habis."
          : "Stok produk sedang habis.",
      );
      return;
    }

    if (variants.length > 0 && !selectedVariant) {
      setSheetError(
        isAlatBahan
          ? "Silakan pilih varian terlebih dahulu."
          : "Silakan pilih warna terlebih dahulu.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/keranjang", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          produkId: produk.id,
          jumlah: Math.max(1, Math.min(stok, jumlah)),
          pilihanWarna: variants.length > 0 ? selectedVariant : "",
          catatanCustom:
            showCustom && isCustomOpen
              ? catatanCustom.trim().slice(0, MAX_CATATAN_CUSTOM)
              : "",
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.status === 401) {
        router.push(`/masuk?returnTo=${encodeURIComponent(returnTo)}`);
        return;
      }

      if (!response.ok) {
        setSheetError(
          data?.error ||
            data?.message ||
            "Produk gagal ditambahkan ke keranjang.",
        );
        return;
      }

      setIsSheetVisible(false);
      setDragOffsetY(0);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      closeTimerRef.current = setTimeout(() => {
        setIsSheetMounted(false);
        closeTimerRef.current = null;
      }, SHEET_ANIMATION_MS);

      const summaryDetail = [selectedVariant || null, `${jumlah} pcs`]
        .filter(Boolean)
        .join(" · ");

      setFeedback({
        type: "success",
        text: `Berhasil ditambahkan (${summaryDetail}).`,
      });
      router.refresh();
    } catch {
      setSheetError(
        "Koneksi sedang terganggu. Silakan coba beberapa saat lagi.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const triggerCtaLabel = isOutOfStock
    ? showCustom
      ? "Slot Penuh"
      : "Stok Habis"
    : estimasiHariPo
      ? "Pesan Pre-Order"
      : "Tambah ke Keranjang";

  const confirmCtaLabel = submitting
    ? "Menambahkan..."
    : estimasiHariPo
      ? "Konfirmasi Pre-Order"
      : "Tambah ke Keranjang";

  const purchaseSheetNode = isSheetMounted ? (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="purchase-sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeSheet();
      }}
      className={`fixed inset-0 z-[90] flex items-end justify-center bg-black/55 backdrop-blur-xs transition-opacity duration-200 md:items-center md:p-4 ${
        isSheetVisible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        style={
          dragOffsetY > 0
            ? {
                transform: `translateY(${dragOffsetY}px)`,
                transition: "none",
              }
            : undefined
        }
        className={`flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-[var(--border-warm)] bg-[var(--surface)] text-[var(--text-primary)] shadow-2xl transition-all duration-200 ease-out md:max-h-[85vh] md:max-w-lg md:rounded-2xl ${
          isSheetVisible
            ? "translate-y-0 md:scale-100 md:opacity-100"
            : "translate-y-full md:translate-y-0 md:scale-95 md:opacity-0"
        }`}
      >
        <div
          onTouchStart={handleSheetTouchStart}
          onTouchMove={handleSheetTouchMove}
          onTouchEnd={handleSheetTouchEnd}
          className="shrink-0 border-b border-[var(--border-warm)] bg-[var(--surface)] px-4 pt-2.5 pb-3.5 sm:px-5 md:pt-4"
        >
          <div
            aria-hidden="true"
            className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[var(--border-control)] md:hidden"
          />

          <div className="flex items-start gap-3">
            <div className="size-16 shrink-0 overflow-hidden rounded-xl border border-[var(--border-warm)] bg-[var(--bg-storefront)]">
              {produk?.gambarUrl ? (
                <img
                  src={produk.gambarUrl}
                  alt={produk.nama}
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center text-[var(--text-muted)]">
                  <ShoppingBag className="size-6 opacity-50" strokeWidth={1.5} />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-0.5">
              <h2
                id="purchase-sheet-title"
                className="truncate text-sm font-semibold text-[var(--text-primary)]"
              >
                {produk?.nama}
              </h2>
              <p className="text-lg font-semibold tabular-nums text-[var(--primary)]">
                {formatRupiah(hargaSatuan)}
              </p>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-muted)]">
                <span className="tabular-nums">Stok: {stok} pcs</span>
                {selectedVariant && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate font-medium text-[var(--text-primary)]">
                      {isAlatBahan ? "Varian" : "Warna"}: {selectedVariant}
                    </span>
                  </>
                )}
              </div>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeSheet}
              disabled={submitting}
              aria-label="Tutup pilihan pesanan"
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-storefront)] hover:text-[var(--text-primary)] disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <X className="size-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4 sm:px-5">
          {variants.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="font-medium text-[var(--text-primary)]">
                  {isAlatBahan ? "Pilih Varian" : "Pilih Warna"}
                </span>
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  {selectedVariant}
                </span>
              </div>

              <div
                role="group"
                aria-label={
                  isAlatBahan ? "Pilih varian produk" : "Pilih warna benang"
                }
                className="flex flex-wrap gap-2"
              >
                {variants.map((variant) => {
                  const isSelected = variant === selectedVariant;
                  const swatch = !isAlatBahan
                    ? resolveSwatchColor(variant)
                    : null;

                  return (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => handleSelectVariant(variant)}
                      aria-pressed={isSelected}
                      className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] ${
                        isSelected
                          ? "border-2 border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                          : "border-[var(--border-control)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[var(--primary)]"
                      }`}
                    >
                      {swatch && (
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: swatch.hex }}
                          className={`inline-flex size-5 shrink-0 items-center justify-center rounded-full border ${
                            swatch.light
                              ? "border-[var(--border-control)]"
                              : "border-black/15"
                          }`}
                        >
                          {isSelected && (
                            <Check
                              className={`size-3 ${
                                swatch.light
                                  ? "text-[var(--text-primary)]"
                                  : "text-white"
                              }`}
                              strokeWidth={2.5}
                            />
                          )}
                        </span>
                      )}

                      <span>{variant}</span>

                      {!swatch && isSelected && (
                        <Check className="size-4 shrink-0" strokeWidth={2.25} />
                      )}
                    </button>
                  );
                })}
              </div>

              {!isAlatBahan && (
                <p className="text-xs text-[var(--text-muted)]">
                  Warna benang asli bisa sedikit berbeda ±5% karena pencahayaan
                  layar.
                </p>
              )}
            </div>
          )}

          <div
            className={`flex flex-wrap items-center justify-between gap-3 ${
              variants.length > 0
                ? "border-t border-[var(--border-warm)] pt-4"
                : ""
            }`}
          >
            <div className="space-y-0.5">
              <span className="block text-sm font-medium text-[var(--text-primary)]">
                Jumlah
              </span>
              <span className="block text-xs tabular-nums text-[var(--text-muted)]">
                Maks. {stok} pcs
              </span>
            </div>

            <div
              role="group"
              aria-label="Atur jumlah pembelian"
              className="inline-flex h-11 items-center overflow-hidden rounded-lg border border-[var(--border-control)] bg-[var(--surface)]"
            >
              <button
                type="button"
                onClick={handleDecrease}
                disabled={isOutOfStock || jumlah <= 1 || submitting}
                aria-label="Kurangi jumlah"
                className="inline-flex size-11 items-center justify-center text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-storefront)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)]"
              >
                <Minus className="size-4" strokeWidth={1.75} />
              </button>

              <span
                aria-live="polite"
                className="min-w-11 px-2 text-center text-sm font-semibold tabular-nums text-[var(--text-primary)]"
              >
                {jumlah}
              </span>

              <button
                type="button"
                onClick={handleIncrease}
                disabled={isOutOfStock || jumlah >= stok || submitting}
                aria-label="Tambah jumlah"
                className="inline-flex size-11 items-center justify-center text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-storefront)] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)]"
              >
                <Plus className="size-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {showCustom && (
            <div className="space-y-3 border-t border-[var(--border-warm)] pt-4">
              <label className="flex min-h-11 cursor-pointer items-center gap-3 select-none">
                <input
                  type="checkbox"
                  checked={isCustomOpen}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setIsCustomOpen(checked);
                    if (!checked) setCatatanCustom("");
                    if (sheetError) setSheetError(null);
                  }}
                  className="size-5 shrink-0 cursor-pointer rounded border border-[var(--border-control)] accent-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2"
                />
                <span className="text-sm font-medium text-[var(--text-primary)]">
                  Tambah catatan custom (warna / ukuran / nama)
                </span>
              </label>

              {isCustomOpen && (
                <div className="space-y-2 pl-0 sm:pl-8">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="catatan-custom-sheet"
                      className="font-medium text-[var(--text-primary)]"
                    >
                      Detail permintaan custom
                    </label>
                    <span
                      aria-live="polite"
                      className={`tabular-nums ${
                        catatanCustom.length >= MAX_CATATAN_CUSTOM
                          ? "font-medium text-[var(--danger)]"
                          : "text-[var(--text-muted)]"
                      }`}
                    >
                      {catatanCustom.length}/{MAX_CATATAN_CUSTOM}
                    </span>
                  </div>

                  <textarea
                    id="catatan-custom-sheet"
                    rows={3}
                    maxLength={MAX_CATATAN_CUSTOM}
                    value={catatanCustom}
                    onChange={(e) => {
                      setCatatanCustom(e.target.value);
                      if (sheetError) setSheetError(null);
                    }}
                    placeholder="Contoh: Ganti pita warna sage, tambah inisial huruf R"
                    className="w-full rounded-lg border border-[var(--border-control)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-1"
                  />

                  {estimasiHariPo && (
                    <p className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                      <Clock className="size-3.5 shrink-0" strokeWidth={1.75} />
                      Estimasi pengerjaan Pre-Order sekitar {estimasiHariPo} hari
                      kerja.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {sheetError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-[var(--danger)]/25 bg-[var(--danger-tint)] p-3 text-xs font-medium text-[var(--danger)]"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                strokeWidth={1.75}
              />
              <span>{sheetError}</span>
            </div>
          )}
        </div>

        <div className="shrink-0 space-y-3 border-t border-[var(--border-warm)] bg-[var(--surface)] px-4 pt-3.5 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-5 md:pb-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs text-[var(--text-muted)]">
              Subtotal ({jumlah} pcs)
            </span>
            <span className="text-base font-semibold tabular-nums text-[var(--text-primary)]">
              {formatRupiah(subtotal)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleConfirmAddToCart}
            disabled={isOutOfStock || submitting}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:bg-[var(--border-warm)] disabled:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2"
          >
            {submitting ? (
              <Loader2 className="size-5 animate-spin" strokeWidth={1.75} />
            ) : (
              <ShoppingBag className="size-5" strokeWidth={1.75} />
            )}
            <span>{confirmCtaLabel}</span>
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <div className="space-y-4 rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 sm:p-5">
        {isOutOfStock && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-lg border border-[var(--danger)]/25 bg-[var(--danger-tint)] p-3 text-xs leading-relaxed text-[var(--danger)]"
          >
            <AlertCircle
              className="mt-0.5 size-4 shrink-0"
              strokeWidth={1.75}
            />
            <p className="font-medium">
              {showCustom
                ? "Slot pengerjaan sedang penuh / stok habis. Kamu tetap bisa menanyakan pembukaan slot berikutnya lewat WhatsApp."
                : "Stok produk ini sedang habis. Silakan cek kembali nanti atau lihat pilihan lain di katalog."}
            </p>
          </div>
        )}

        {variants.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-[var(--text-primary)]">
                {isAlatBahan ? "Varian Tersedia" : "Pilihan Warna"} (
                {variants.length})
              </span>

              {!isOutOfStock && (
                <button
                  type="button"
                  onClick={() => openSheet()}
                  className="inline-flex items-center gap-0.5 text-xs font-medium text-[var(--primary)] transition-colors hover:text-[var(--primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                >
                  <span>Atur Pilihan</span>
                  <ChevronRight className="size-3.5" strokeWidth={2} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {variants.map((variant) => {
                const isSelected = variant === selectedVariant;
                const swatch = !isAlatBahan
                  ? resolveSwatchColor(variant)
                  : null;

                return (
                  <button
                    key={variant}
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => openSheet({ preselectVariant: variant })}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${
                      isSelected
                        ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                        : "border-[var(--border-control)] bg-[var(--surface)] text-[var(--text-primary)] hover:border-[var(--primary)]"
                    }`}
                  >
                    {swatch && (
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: swatch.hex }}
                        className={`size-3.5 shrink-0 rounded-full border ${
                          swatch.light
                            ? "border-[var(--border-control)]"
                            : "border-black/15"
                        }`}
                      />
                    )}
                    <span>{variant}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {!isOutOfStock && (
          <button
            type="button"
            onClick={() => openSheet({ focusCustom: false })}
            className="flex min-h-12 w-full items-center justify-between gap-3 rounded-lg border border-[var(--border-warm)] bg-[var(--bg-storefront)]/60 px-3.5 py-2.5 text-left transition-colors hover:border-[var(--primary)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              {showCustom ? (
                <PenLine
                  className="size-4 shrink-0 text-[var(--secondary)]"
                  strokeWidth={1.75}
                />
              ) : (
                <SlidersHorizontal
                  className="size-4 shrink-0 text-[var(--secondary)]"
                  strokeWidth={1.75}
                />
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                  {selectedVariant ? `${selectedVariant} · ` : ""}
                  {jumlah} pcs ({formatRupiah(subtotal)})
                </p>
                <p className="truncate text-[11px] text-[var(--text-muted)]">
                  {showCustom
                    ? isCustomOpen && catatanCustom.trim()
                      ? `Catatan: "${catatanCustom.trim()}"`
                      : "Atur jumlah & catatan custom (opsional)"
                    : "Klik untuk ubah jumlah pembelian"}
                </p>
              </div>
            </div>

            <ChevronRight
              className="size-4 shrink-0 text-[var(--text-muted)]"
              strokeWidth={1.75}
            />
          </button>
        )}

        <div className="hidden pt-1 md:block">
          <button
            type="button"
            onClick={() => openSheet()}
            disabled={isOutOfStock}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:bg-[var(--border-warm)] disabled:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2"
          >
            <ShoppingBag className="size-5" strokeWidth={1.75} />
            <span>{triggerCtaLabel}</span>
          </button>
        </div>

        {showCustom && (
          <a
            href={buildWhatsAppUrl({ isSlotInquiry: isOutOfStock })}
            target="_blank"
            rel="noopener noreferrer"
            className={`${
              isOutOfStock ? "hidden md:inline-flex" : "inline-flex"
            } min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[var(--secondary)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--secondary)] transition-colors duration-150 hover:bg-[var(--secondary-tint)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2`}
          >
            <MessageCircle className="size-4 shrink-0" strokeWidth={1.75} />
            <span>
              {isOutOfStock
                ? "Tanya Slot via WhatsApp"
                : "Tanya / Diskusi Custom via WhatsApp"}
            </span>
          </a>
        )}

        {feedback && (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            aria-live="polite"
            className={`hidden items-center justify-between gap-3 rounded-lg p-3 text-xs font-medium md:flex ${
              feedback.type === "error"
                ? "bg-[var(--danger-tint)] text-[var(--danger)]"
                : "bg-[var(--secondary-tint)] text-[var(--secondary)]"
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.type === "error" ? (
                <AlertCircle className="size-4 shrink-0" strokeWidth={1.75} />
              ) : (
                <CheckCircle2 className="size-4 shrink-0" strokeWidth={1.75} />
              )}
              <span>{feedback.text}</span>
            </div>

            {feedback.type === "success" && (
              <Link
                href="/keranjang"
                className="shrink-0 font-semibold underline underline-offset-2 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                Lihat Keranjang
              </Link>
            )}
          </div>
        )}
      </div>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          aria-live="polite"
          className="fixed inset-x-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-40 md:hidden"
        >
          <div
            className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium shadow-lg ${
              feedback.type === "error"
                ? "border-[var(--danger)]/30 bg-[var(--danger-tint)] text-[var(--danger)]"
                : "border-[var(--secondary)]/30 bg-[var(--secondary-tint)] text-[var(--secondary)]"
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.type === "error" ? (
                <AlertCircle className="size-4 shrink-0" strokeWidth={1.75} />
              ) : (
                <CheckCircle2 className="size-4 shrink-0" strokeWidth={1.75} />
              )}
              <span>{feedback.text}</span>
            </div>

            <div className="flex items-center gap-1">
              {feedback.type === "success" && (
                <Link
                  href="/keranjang"
                  className="inline-flex min-h-9 items-center px-1.5 font-semibold underline underline-offset-2"
                >
                  Lihat
                </Link>
              )}
              <button
                type="button"
                onClick={() => setFeedback(null)}
                aria-label="Tutup notifikasi"
                className="inline-flex size-8 items-center justify-center rounded-md hover:bg-black/5"
              >
                <X className="size-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-warm)] bg-[var(--surface)] px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(45,42,38,0.08)] md:hidden">
        {isOutOfStock && showCustom ? (
          <a
            href={buildWhatsAppUrl({ isSlotInquiry: true })}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[var(--secondary)] px-5 text-sm font-semibold text-white transition-colors duration-150 hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2"
          >
            <MessageCircle className="size-5" strokeWidth={1.75} />
            <span>Tanya Slot via WhatsApp</span>
          </a>
        ) : (
          <div className="flex items-center gap-2.5">
            {showCustom && (
              <a
                href={buildWhatsAppUrl({ isSlotInquiry: false })}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Tanya atau diskusi custom via WhatsApp"
                className="inline-flex size-12 shrink-0 items-center justify-center rounded-lg border border-[var(--secondary)] bg-[var(--surface)] text-[var(--secondary)] transition-colors hover:bg-[var(--secondary-tint)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                <MessageCircle className="size-5" strokeWidth={1.75} />
              </a>
            )}

            <button
              type="button"
              onClick={() => openSheet()}
              disabled={isOutOfStock}
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:bg-[var(--border-warm)] disabled:text-[var(--text-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2"
            >
              <ShoppingBag className="size-5" strokeWidth={1.75} />
              <span>{triggerCtaLabel}</span>
            </button>
          </div>
        )}
      </div>

      {typeof document !== "undefined" && purchaseSheetNode
        ? createPortal(purchaseSheetNode, document.body)
        : null}
    </>
  );
}
