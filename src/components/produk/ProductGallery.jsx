"use client";

import { useMemo, useState } from "react";
import { ZoomIn, X } from "lucide-react";

function isSafeImageSrc(url) {
  if (!url || typeof url !== "string") return false;
  if (url.startsWith("/")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export default function ProductGallery({
  nama = "Produk",
  gambarUrl = "",
  galeriUrl = [],
}) {
  const images = useMemo(() => {
    const combined = [gambarUrl, ...(Array.isArray(galeriUrl) ? galeriUrl : [])]
      .filter(isSafeImageSrc);
    const unique = Array.from(new Set(combined));
    return unique.length > 0 ? unique : ["/logo-eis-simple-art.png"];
  }, [gambarUrl, galeriUrl]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  const safeIndex = activeIndex < images.length ? activeIndex : 0;
  const activeSrc = images[safeIndex];

  return (
    <section aria-label="Galeri foto produk" className="space-y-3">
      <div className="group relative aspect-square overflow-hidden rounded-xl border border-[var(--border-warm)] bg-white">
        <button
          type="button"
          onClick={() => setIsZoomOpen(true)}
          aria-label={`Perbesar foto ${nama}`}
          className="block h-full w-full cursor-zoom-in text-left"
        >
          <img
            src={activeSrc}
            alt={`${nama} - foto ${safeIndex + 1}`}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </button>

        <button
          type="button"
          onClick={() => setIsZoomOpen(true)}
          aria-label="Zoom foto"
          className="absolute right-3 bottom-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--border-warm)] bg-white/95 px-2.5 text-xs font-medium text-[var(--text-primary)] shadow-sm hover:bg-white"
        >
          <ZoomIn className="size-3.5" />
          Perbesar
        </button>
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
          {images.map((src, index) => {
            const isActive = index === safeIndex;
            return (
              <button
                key={`${src}-${index}`}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Lihat thumbnail ${index + 1}`}
                aria-pressed={isActive}
                className={`aspect-square overflow-hidden rounded-lg border bg-white transition-all ${
                  isActive
                    ? "border-[var(--primary)] ring-2 ring-[var(--primary)]/30"
                    : "border-[var(--border-warm)] opacity-80 hover:opacity-100"
                }`}
              >
                <img
                  src={src}
                  alt={`${nama} thumbnail ${index + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {isZoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview foto ${nama}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setIsZoomOpen(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-xl bg-white p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsZoomOpen(false)}
              aria-label="Tutup preview foto"
              className="absolute top-3 right-3 z-10 inline-flex size-9 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
            >
              <X className="size-4" />
            </button>
            <img
              src={activeSrc}
              alt={`${nama} tampilan diperbesar`}
              className="max-h-[82vh] w-auto rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
