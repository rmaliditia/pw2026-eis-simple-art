// src/lib/supabase-storage.js

function getSupabaseStorageConfig() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!rawUrl || !serviceRoleKey) {
    throw new Error(
      "Konfigurasi Supabase Storage (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY) belum lengkap.",
    );
  }

  return {
    baseUrl: rawUrl.replace(/\/+$/, ""),
    serviceRoleKey,
  };
}

function normalizeObjectPath(objectPath) {
  const segments = String(objectPath ?? "")
    .split("/")
    .filter(Boolean);

  if (
    segments.length === 0 ||
    segments.some((s) => s === "." || s === ".." || s.includes("\\"))
  ) {
    throw new Error("Path objek Supabase Storage tidak valid.");
  }

  return {
    normalizedPath: segments.join("/"),
    encodedPath: segments.map((s) => encodeURIComponent(s)).join("/"),
  };
}

function isObjectNotFoundResponse(status, errorText) {
  if (status !== 404 && status !== 400) return false;
  if (!errorText) return status === 404;

  try {
    const parsed = JSON.parse(errorText);
    const message = String(parsed?.message ?? "").toLowerCase();
    const error = String(parsed?.error ?? "").toLowerCase();

    // Jangan sembunyikan salah nama bucket atau tenant sebagai "file sudah tidak ada"
    if (
      message.includes("bucket not found") ||
      error === "nosuchbucket" ||
      message.includes("tenant not found") ||
      error === "tenantnotfound"
    ) {
      return false;
    }

    return (
      status === 404 ||
      String(parsed?.statusCode) === "404" ||
      error === "not_found" ||
      error === "nosuchkey" ||
      message.includes("object not found") ||
      message.includes("resource was not found")
    );
  } catch {
    return status === 404;
  }
}

/**
 * Mengunggah file ke bucket publik Supabase Storage melalui REST API.
 * Mengembalikan { publicUrl, objectPath }.
 */
export async function uploadToSupabaseStorage({
  bucket,
  objectPath,
  buffer,
  contentType,
}) {
  if (typeof bucket !== "string" || !bucket.trim()) {
    throw new Error("Nama bucket Supabase Storage tidak valid.");
  }

  const { baseUrl, serviceRoleKey } = getSupabaseStorageConfig();
  const encodedBucket = encodeURIComponent(bucket.trim());
  const { normalizedPath, encodedPath } = normalizeObjectPath(objectPath);

  const uploadUrl = `${baseUrl}/storage/v1/object/${encodedBucket}/${encodedPath}`;

  const response = await fetch(uploadUrl, {
    method: "POST",
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": contentType,
      "x-upsert": "false",
      "cache-control": "max-age=31536000",
    },
    body: buffer,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(
      `Supabase Storage upload gagal (${response.status}): ${errorText}`,
    );
  }

  const publicUrl = `${baseUrl}/storage/v1/object/public/${encodedBucket}/${encodedPath}`;
  return { publicUrl, objectPath: normalizedPath };
}

/**
 * Menghapus objek dari Supabase Storage secara aman (idempotent).
 * Jika file sudah tidak ada (404 / HTTP 400 dengan statusCode 404), tetap dianggap berhasil.
 */
export async function deleteFromSupabaseStorage({ bucket, objectPath }) {
  if (
    typeof bucket !== "string" ||
    !bucket.trim() ||
    typeof objectPath !== "string" ||
    !objectPath.trim()
  ) {
    return false;
  }

  const { baseUrl, serviceRoleKey } = getSupabaseStorageConfig();
  const encodedBucket = encodeURIComponent(bucket.trim());
  const { encodedPath } = normalizeObjectPath(objectPath);

  const deleteUrl = `${baseUrl}/storage/v1/object/${encodedBucket}/${encodedPath}`;

  const response = await fetch(deleteUrl, {
    method: "DELETE",
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    if (isObjectNotFoundResponse(response.status, errorText)) {
      return true;
    }
    throw new Error(
      `Supabase Storage delete gagal (${response.status}): ${errorText}`,
    );
  }

  return true;
}

/**
 * Mengekstrak objectPath dari URL publik Supabase Storage untuk bucket tertentu.
 * Mengembalikan null jika URL berasal dari sumber eksternal (mis. foto Google OAuth).
 */
export function extractSupabaseObjectPath(publicUrl, bucket) {
  if (
    typeof publicUrl !== "string" ||
    !publicUrl.trim() ||
    typeof bucket !== "string" ||
    !bucket.trim()
  ) {
    return null;
  }

  const rawBaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!rawBaseUrl) return null;

  try {
    const parsedUrl = new URL(publicUrl.trim());
    const parsedBase = new URL(rawBaseUrl.trim());

    if (parsedUrl.origin !== parsedBase.origin) {
      return null;
    }

    const prefix = `/storage/v1/object/public/${encodeURIComponent(bucket.trim())}/`;
    if (!parsedUrl.pathname.startsWith(prefix)) {
      return null;
    }

    const rawPath = parsedUrl.pathname.slice(prefix.length);
    if (!rawPath) return null;

    const decodedSegments = rawPath
      .split("/")
      .map((segment) => decodeURIComponent(segment));

    if (
      decodedSegments.some(
        (s) =>
          !s || s === "." || s === ".." || s.includes("/") || s.includes("\\"),
      )
    ) {
      return null;
    }

    return decodedSegments.join("/");
  } catch {
    return null;
  }
}
