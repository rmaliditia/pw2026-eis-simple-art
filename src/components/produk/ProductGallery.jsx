"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import {
  ChevronLeft,
  ChevronRight,
  ImageOff,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

function normalizeGalleryImages(gambarUrl, galeriUrl, nama, defaultSubcaption) {
  const rawItems = [];

  if (gambarUrl) {
    rawItems.push(gambarUrl);
  }

  if (Array.isArray(galeriUrl)) {
    rawItems.push(...galeriUrl);
  } else if (typeof galeriUrl === "string" && galeriUrl.trim()) {
    const trimmed = galeriUrl.trim();
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) rawItems.push(...parsed);
      } catch {
        rawItems.push(trimmed);
      }
    } else {
      rawItems.push(
        ...trimmed
          .split(/[\n,]+/)
          .map((item) => item.trim())
          .filter(Boolean),
      );
    }
  }

  const seen = new Set();
  const normalized = [];

  rawItems.forEach((item) => {
    if (!item) return;

    const src =
      typeof item === "string"
        ? item.trim()
        : String(item.url || item.src || "").trim();

    if (!src || seen.has(src)) return;
    seen.add(src);

    const idx = normalized.length;
    const customCaption =
      typeof item === "object" ? item.caption || item.label || item.alt : "";
    const customSubcaption =
      typeof item === "object" ? item.subcaption || item.deskripsi : "";

    normalized.push({
      src,
      alt:
        (typeof item === "object" && item.alt) ||
        customCaption ||
        `${nama} — Foto ${idx + 1}`,
      caption: customCaption || nama,
      subcaption: customSubcaption || defaultSubcaption || "",
    });
  });

  return normalized;
}

export default function ProductGallery({
  nama = "Produk",
  gambarUrl = null,
  galeriUrl = null,
  subcaption = "",
}) {
  const images = useMemo(
    () => normalizeGalleryImages(gambarUrl, galeriUrl, nama, subcaption),
    [gambarUrl, galeriUrl, nama, subcaption],
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  const touchStartX = useRef(null);
  const lastTapRef = useRef(0);
  const lastTouchHandledRef = useRef(0);
  const triggerBtnRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (activeIndex >= images.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, images.length]);

  const totalImages = images.length;
  const hasMultiple = totalImages > 1;
  const currentImage = images[activeIndex] || images[0] || null;

  const openLightbox = useCallback(
    (index = activeIndex) => {
      if (!totalImages) return;
      setActiveIndex(index);
      setIsZoomed(false);
      setIsLightboxOpen(true);
    },
    [activeIndex, totalImages],
  );

  const closeLightbox = useCallback(() => {
    setIsLightboxOpen(false);
    setIsZoomed(false);
    requestAnimationFrame(() => {
      triggerBtnRef.current?.focus();
    });
  }, []);

  const goPrev = useCallback(() => {
    if (!hasMultiple) return;
    setActiveIndex((prev) => (prev - 1 + totalImages) % totalImages);
    setIsZoomed(false);
  }, [hasMultiple, totalImages]);

  const goNext = useCallback(() => {
    if (!hasMultiple) return;
    setActiveIndex((prev) => (prev + 1) % totalImages);
    setIsZoomed(false);
  }, [hasMultiple, totalImages]);

  const selectImage = useCallback((idx) => {
    setActiveIndex(idx);
    setIsZoomed(false);
  }, []);

  useEffect(() => {
    if (!isLightboxOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isLightboxOpen, closeLightbox, goPrev, goNext]);

  const handleTouchStart = (e) => {
    if (e.touches.length !== 1) return;
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || !e.changedTouches.length) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;

    if (!isZoomed && hasMultiple && Math.abs(deltaX) > 45) {
      if (deltaX > 0) goPrev();
      else goNext();
    }
  };

  const handleImageTouchEnd = (e) => {
    if (e.changedTouches.length !== 1) return;
    const now = Date.now();
    if (now - lastTapRef.current < 300) {
      e.preventDefault();
      setIsZoomed((z) => !z);
      lastTapRef.current = 0;
      lastTouchHandledRef.current = now;
    } else {
      lastTapRef.current = now;
    }
  };

  const handleImageDoubleClick = () => {
    if (Date.now() - lastTouchHandledRef.current < 400) return;
    setIsZoomed((z) => !z);
  };

  if (!currentImage) {
    return (
      <div className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] text-[var(--text-muted)]">
        <ImageOff className="size-8 opacity-60" strokeWidth={1.5} />
        <span className="text-xs">Foto produk belum tersedia</span>
      </div>
    );
  }

  const resolvedCaption = hasMultiple
    ? currentImage.caption === nama
      ? `${nama} — Foto ${activeIndex + 1}`
      : currentImage.caption
    : currentImage.caption;

  const resolvedSubcaption = currentImage.subcaption.trim();

  const bottomHintText = isZoomed
    ? "Ketuk 2x gambar untuk kembali normal · Tekan Esc untuk tutup"
    : hasMultiple
      ? "Ketuk 2x untuk zoom · Pilih thumbnail atau geser foto · Esc untuk tutup"
      : "Ketuk 2x gambar untuk zoom · Tekan Esc untuk tutup";

  const lightboxNode = isLightboxOpen ? (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau foto ${nama}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeLightbox();
      }}
      className="fixed inset-0 z-[100] flex flex-col bg-[#1A1816]/95 text-white backdrop-blur-sm"
    >
      <div className="mx-auto flex w-full max-w-3xl shrink-0 items-center justify-between px-4 pt-4 pb-2">
        <span className="rounded-full bg-white/15 px-3.5 py-1 text-xs font-medium tabular-nums text-white">
          {activeIndex + 1} / {totalImages}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsZoomed((z) => !z)}
            aria-label={isZoomed ? "Perkecil foto" : "Perbesar foto"}
            aria-pressed={isZoomed}
            className="inline-flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1A1816]"
          >
            {isZoomed ? (
              <ZoomOut className="size-5" strokeWidth={1.75} />
            ) : (
              <ZoomIn className="size-5" strokeWidth={1.75} />
            )}
          </button>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeLightbox}
            aria-label="Tutup lightbox foto"
            className="inline-flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1A1816]"
          >
            <X className="size-5" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <figure
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeLightbox();
        }}
        className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col items-center justify-center gap-3.5 px-4 py-2"
      >
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) closeLightbox();
          }}
          className="relative flex w-full items-center justify-center"
        >
          <div className="relative flex aspect-square max-h-[54vh] w-full max-w-[460px] items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#2D2A26]">
            <img
              src={currentImage.src}
              alt={currentImage.alt}
              onDoubleClick={handleImageDoubleClick}
              onTouchEnd={handleImageTouchEnd}
              className={[
                "size-full select-none object-cover transition-transform duration-300",
                isZoomed
                  ? "scale-150 cursor-zoom-out"
                  : "scale-100 cursor-zoom-in",
              ].join(" ")}
            />
          </div>

          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Foto sebelumnya"
                className="absolute top-1/2 left-2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white transition-colors hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] sm:left-4"
              >
                <ChevronLeft className="size-5" strokeWidth={1.75} />
              </button>

              <button
                type="button"
                onClick={goNext}
                aria-label="Foto berikutnya"
                className="absolute top-1/2 right-2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white transition-colors hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] sm:right-4"
              >
                <ChevronRight className="size-5" strokeWidth={1.75} />
              </button>
            </>
          )}
        </div>

        <figcaption className="flex w-full max-w-[460px] flex-col gap-1 px-1 text-center">
          <p className="text-sm font-semibold text-white sm:text-base">
            {resolvedCaption}
          </p>
          {resolvedSubcaption && (
            <p className="text-xs leading-relaxed text-white/75">
              {resolvedSubcaption}
            </p>
          )}
        </figcaption>
      </figure>

      <div className="shrink-0 space-y-2 border-t border-white/10 bg-black/35 px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="w-full overflow-x-auto">
          <div
            role="list"
            aria-label="Pilih foto produk"
            className="mx-auto flex w-fit items-center justify-center gap-2.5 px-1 py-1"
          >
            {images.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={`lightbox-thumb-${item.src}-${idx}`}
                  type="button"
                  role="listitem"
                  onClick={() => selectImage(idx)}
                  aria-label={`Tampilkan foto ${idx + 1} dari ${totalImages}`}
                  aria-current={isActive ? "true" : undefined}
                  className={[
                    "size-14 min-h-11 min-w-11 shrink-0 overflow-hidden rounded-lg transition-all",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1A1816]",
                    isActive
                      ? "scale-105 border-2 border-[var(--primary)] ring-2 ring-[var(--primary)]/45 opacity-100"
                      : "border border-white/25 opacity-60 hover:opacity-95",
                  ].join(" ")}
                >
                  <img
                    src={item.src}
                    alt=""
                    className="pointer-events-none size-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-center text-[11px] text-white/60">
          {bottomHintText}
        </p>
      </div>
    </div>
  ) : null;

  return (
    <div className="space-y-3">
      <div className="group relative aspect-square w-full overflow-hidden rounded-xl border border-[var(--border-warm)] bg-[var(--surface)]">
        <button
          ref={triggerBtnRef}
          type="button"
          onClick={() => openLightbox(activeIndex)}
          aria-label={`Perbesar foto ${resolvedCaption}`}
          className="block size-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-inset"
        >
          <img
            src={currentImage.src}
            alt={currentImage.alt}
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </button>

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium tabular-nums text-white backdrop-blur-sm">
            {activeIndex + 1} / {totalImages}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
            <Maximize2 className="size-3.5" strokeWidth={1.75} />
            <span>Perbesar</span>
          </span>
        </div>

        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Foto sebelumnya"
              className="absolute top-1/2 left-2.5 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition-colors hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <ChevronLeft className="size-5" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Foto berikutnya"
              className="absolute top-1/2 right-2.5 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition-colors hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            >
              <ChevronRight className="size-5" strokeWidth={1.75} />
            </button>
          </>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <div
          role="list"
          aria-label="Daftar thumbnail foto produk"
          className="mx-auto flex w-fit items-center justify-center gap-2.5 px-1 py-1"
        >
          {images.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={`pdp-thumb-${item.src}-${idx}`}
                type="button"
                role="listitem"
                onClick={() => selectImage(idx)}
                aria-label={`Lihat foto ${idx + 1} dari ${totalImages}`}
                aria-current={isActive ? "true" : undefined}
                className={[
                  "size-16 min-h-11 min-w-11 shrink-0 overflow-hidden rounded-lg transition-all",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-storefront)]",
                  isActive
                    ? "border-2 border-[var(--primary)] ring-2 ring-[var(--primary)]/25 opacity-100"
                    : "border border-[var(--border-control)] opacity-70 hover:opacity-100",
                ].join(" ")}
              >
                <img
                  src={item.src}
                  alt=""
                  className="pointer-events-none size-full object-cover"
                />
              </button>
            );
          })}
        </div>
      </div>

      {typeof document !== "undefined" && lightboxNode
        ? createPortal(lightboxNode, document.body)
        : null}
    </div>
  );
}
