/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";

const SIZE_CLASSES = {
  md: "size-14 text-lg",
  lg: "size-16 text-xl",
  xl: "size-20 text-2xl",
};

export function getUserInitials(name) {
  if (!name || typeof name !== "string") return "U";

  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ProfileAvatar({
  src,
  name,
  size = "md",
  className = "",
}) {
  const [failedSrc, setFailedSrc] = useState(null);

  const safeSrc = typeof src === "string" && src.trim() ? src.trim() : null;
  const showImage = Boolean(safeSrc && failedSrc !== safeSrc);
  const displayName = name?.trim() || "Pengguna";
  const initials = getUserInitials(displayName);
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--border-warm)] bg-[var(--secondary-tint)] font-semibold text-[var(--secondary)] ${sizeClass} ${className}`}
    >
      {showImage ? (
        <img
          src={safeSrc}
          alt={`Foto profil ${displayName}`}
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(safeSrc)}
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </div>
  );
}
