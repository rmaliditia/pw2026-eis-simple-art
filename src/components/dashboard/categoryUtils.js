// Konstanta & helper bersama untuk halaman Kategori

// Target sentuh minimal 44px + outline fokus yang jelas (menimpa outline-none bawaan Button)
export const CONTROL =
  "min-h-11 min-w-11 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

// Slug ini menentukan aturan Alat & Bahan (isHandmade & bisaCustom = false)
export const SLUG_TERKUNCI = "alat-dan-bahan";

export function buatSlug(nama) {
  return nama
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " dan ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function hrefKategori({ cari, page }) {
  const params = new URLSearchParams();
  if (cari) params.set("cari", cari);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/dashboard/kategori?${query}` : "/dashboard/kategori";
}

function teksDetail(details) {
  if (!details) return "";
  const daftar = typeof details === "string" ? [details] : Object.values(details);
  return daftar
    .flat()
    .map((item) => (typeof item === "string" ? item : item?.message))
    .filter(Boolean)
    .join(" ");
}

export async function kirimKategori(url, method, body) {
  let response;
  try {
    response = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Koneksi terputus. Periksa internetmu lalu coba lagi.");
  }

  const hasil = await response.json().catch(() => ({}));
  if (!response.ok) {
    const pesan = [hasil.error, teksDetail(hasil.details)].filter(Boolean).join(" ");
    throw new Error(pesan || "Permintaan gagal. Coba lagi sebentar lagi.");
  }
  return hasil;
}