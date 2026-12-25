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

function encodeObjectPath(objectPath) {
  return objectPath
    .split("/")
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join("/");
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
  const { baseUrl, serviceRoleKey } = getSupabaseStorageConfig();
  const encodedBucket = encodeURIComponent(bucket);
  const encodedPath = encodeObjectPath(objectPath);

  const uploadUrl = `${baseUrl}/storage/v1/object/${encodedBucket}/${encodedPath}`;

  const response = await fetch(uploadUrl, {
    method: "POST",
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": contentType,
      "x-upsert": "false",
      "cache-control": "31536000",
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
  return { publicUrl, objectPath };
}

/**
 * Menghapus objek dari Supabase Storage secara aman (idempotent).
 * Jika file sudah tidak ada (404), tetap dianggap berhasil.
 */
export async function deleteFromSupabaseStorage({ bucket, objectPath }) {
  if (!bucket || !objectPath) return false;

  const { baseUrl, serviceRoleKey } = getSupabaseStorageConfig();
  const encodedBucket = encodeURIComponent(bucket);
  const encodedPath = encodeObjectPath(objectPath);

  const deleteUrl = `${baseUrl}/storage/v1/object/${encodedBucket}/${encodedPath}`;

  const response = await fetch(deleteUrl, {
    method: "DELETE",
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
    },
  });

  if (response.status === 404) {
    return true;
  }

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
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
  if (typeof publicUrl !== "string" || !publicUrl.trim() || !bucket) {
    return null;
  }

  const rawBaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!rawBaseUrl) return null;

  try {
    const parsedUrl = new URL(publicUrl);
    const parsedBase = new URL(rawBaseUrl);

    if (parsedUrl.origin !== parsedBase.origin) {
      return null;
    }

    const prefix = `/storage/v1/object/public/${encodeURIComponent(bucket)}/`;
    if (!parsedUrl.pathname.startsWith(prefix)) {
      return null;
    }

    const rawPath = parsedUrl.pathname.slice(prefix.length);
    if (!rawPath) return null;

    return rawPath
      .split("/")
      .map((segment) => decodeURIComponent(segment))
      .join("/");
  } catch {
    return null;
  }
}