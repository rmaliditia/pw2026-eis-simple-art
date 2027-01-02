"use client";

import { useCallback, useMemo, useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";
import CheckoutHeader from "./CheckoutHeader";
import OrderSummaryCard from "./OrderSummaryCard";
import PaymentSummaryCard from "./PaymentSummaryCard";
import ShippingAddressForm from "./ShippingAddressForm";

const NO_HP_REGEX = /^[0-9+\-\s()]{8,20}$/;

const SNAP_SCRIPT_URL =
  process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true"
    ? "https://app.midtrans.com/snap/snap.js"
    : "https://app.sandbox.midtrans.com/snap/snap.js";

function validateField(name, value) {
  const trimmed = typeof value === "string" ? value.trim() : "";
  switch (name) {
    case "namaPenerima":
      if (!trimmed) return "Nama penerima belum diisi.";
      if (trimmed.length > 100) return "Nama penerima maksimal 100 karakter.";
      return "";
    case "noHpPenerima":
      if (!trimmed) return "Nomor HP penerima belum diisi.";
      if (!NO_HP_REGEX.test(trimmed))
        return "Nomor HP tidak valid (8–20 digit/karakter).";
      return "";
    case "kodeProvinsi":
      if (!trimmed) return "Provinsi tujuan wajib dipilih.";
      return "";
    case "kodeKota":
      if (!trimmed) return "Kota/Kabupaten tujuan wajib dipilih.";
      return "";
    case "alamatLengkap":
      if (!trimmed) return "Alamat lengkap wajib diisi.";
      if (trimmed.length < 10)
        return "Alamat lengkap minimal 10 karakter agar kurir mudah menemukan tujuan.";
      if (trimmed.length > 500) return "Alamat lengkap maksimal 500 karakter.";
      return "";
    case "catatanPembeli":
      if (trimmed.length > 300)
        return "Catatan pengirim maksimal 300 karakter.";
      return "";
    default:
      return "";
  }
}

export default function CheckoutClient({
  items = [],
  provinsiList = [],
  initialProfile = { namaPenerima: "", noHpPenerima: "" },
}) {
  const router = useRouter();

  const [formValues, setFormValues] = useState({
    namaPenerima: initialProfile.namaPenerima || "",
    noHpPenerima: initialProfile.noHpPenerima || "",
    kodeProvinsi: "",
    provinsi: "",
    kodeKota: "",
    kota: "",
    alamatLengkap: "",
    catatanPembeli: "",
  });

  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState("");
  const [kotaList, setKotaList] = useState([]);
  const [isLoadingKota, setIsLoadingKota] = useState(false);
  const [kotaError, setKotaError] = useState("");
  const [ongkirData, setOngkirData] = useState(null);
  const [isLoadingOngkir, setIsLoadingOngkir] = useState(false);
  const [ongkirError, setOngkirError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSnapActive, setIsSnapActive] = useState(false);

  const hasAutoFillProfile = Boolean(
    initialProfile.namaPenerima || initialProfile.noHpPenerima,
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + (item.produk?.harga || 0) * item.jumlah,
        0,
      ),
    [items],
  );

  const totalBayar =
    subtotal + (ongkirData && !ongkirError ? ongkirData.tarifFlat : 0);

  const loadKota = useCallback(async (kodeProvinsi) => {
    if (!kodeProvinsi) return;
    setIsLoadingKota(true);
    setKotaError("");

    try {
      const res = await fetch(
        `https://www.emsifa.com/api-wilayah-indonesia/v2/regencies/${encodeURIComponent(kodeProvinsi)}.json`,
      );
      if (!res.ok) throw new Error("Gagal memuat kota");
      const payload = await res.json();
      const rawArray = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : [];
      const list = rawArray
        .filter((item) => item?.id && item?.name)
        .map((item) => ({
          kodeKota: String(item.id).trim(),
          kota: String(item.name).trim().replace(/\s+/g, " ").toUpperCase(),
        }))
        .sort((a, b) => a.kota.localeCompare(b.kota, "id"));
      setKotaList(list);
    } catch {
      setKotaList([]);
      setKotaError("Daftar kota/kabupaten gagal dimuat.");
    } finally {
      setIsLoadingKota(false);
    }
  }, []);

  const loadOngkir = useCallback(async (kodeProvinsi) => {
    if (!kodeProvinsi) return;
    setIsLoadingOngkir(true);
    setOngkirError("");

    try {
      const res = await fetch(
        `/api/ongkir?kodeProvinsi=${encodeURIComponent(kodeProvinsi)}`,
      );
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !payload?.data) {
        throw new Error(payload?.error || "Gagal menghitung ongkos kirim.");
      }
      setOngkirData(payload.data);
    } catch (err) {
      setOngkirData(null);
      setOngkirError(err.message || "Ongkos kirim gagal dimuat.");
    } finally {
      setIsLoadingOngkir(false);
    }
  }, []);

  function handleFieldChange(field, value) {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
    }
  }

  function handleFieldBlur(field) {
    setErrors((prev) => ({
      ...prev,
      [field]: validateField(field, formValues[field]),
    }));
  }

  function handleProvinsiChange(kodeProvinsi) {
    const selected = provinsiList.find((p) => p.kodeProvinsi === kodeProvinsi);
    setFormValues((prev) => ({
      ...prev,
      kodeProvinsi,
      provinsi: selected?.namaProvinsi || "",
      kodeKota: "",
      kota: "",
    }));
    setErrors((prev) => ({ ...prev, kodeProvinsi: "", kodeKota: "" }));
    loadKota(kodeProvinsi);
    loadOngkir(kodeProvinsi);
  }

  function handleKotaChange(kodeKota) {
    const selected = kotaList.find((k) => k.kodeKota === kodeKota);
    setFormValues((prev) => ({
      ...prev,
      kodeKota,
      kota: selected?.kota || "",
    }));
    setErrors((prev) => ({ ...prev, kodeKota: "" }));
  }

  async function handleSubmit() {
    if (isSubmitting || isLoadingOngkir) return;
    setGlobalError("");

    const fieldsToValidate = [
      "namaPenerima",
      "noHpPenerima",
      "kodeProvinsi",
      "kodeKota",
      "alamatLengkap",
      "catatanPembeli",
    ];
    const nextErrors = {};
    for (const field of fieldsToValidate) {
      const msg = validateField(field, formValues[field]);
      if (msg) nextErrors[field] = msg;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setGlobalError("Periksa kembali data pengiriman yang belum lengkap.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/pesanan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          keranjangItemIds: items.map((item) => item.id),
          namaPenerima: formValues.namaPenerima.trim(),
          noHpPenerima: formValues.noHpPenerima.trim(),
          kodeProvinsi: formValues.kodeProvinsi,
          provinsi: formValues.provinsi,
          kodeKota: formValues.kodeKota,
          kota: formValues.kota,
          alamatLengkap: formValues.alamatLengkap.trim(),
          catatanPembeli: formValues.catatanPembeli.trim(),
        }),
      });

      if (response.status === 401) {
        router.push("/masuk?returnTo=/keranjang");
        return;
      }

      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload?.data) {
        if (payload?.details) setErrors(payload.details);
        setGlobalError(
          payload?.error || "Gagal memproses pesanan. Silakan coba lagi.",
        );
        return;
      }

      const { snapToken, snapRedirectUrl, kodePesanan } = payload.data;
      const targetPesananUrl = `/pesanan?kode=${encodeURIComponent(kodePesanan)}`;

      if (typeof window !== "undefined" && window.snap?.pay && snapToken) {
        setIsSnapActive(true);
        window.snap.pay(snapToken, {
          onSuccess: () => router.push(targetPesananUrl),
          onPending: () => router.push(targetPesananUrl),
          onError: () => router.push(targetPesananUrl),
          onClose: () => router.push(targetPesananUrl),
        });
        return;
      }

      if (snapRedirectUrl) {
        window.location.assign(snapRedirectUrl);
        return;
      }

      router.push(targetPesananUrl);
    } catch {
      setGlobalError(
        "Koneksi terganggu saat memproses pembayaran. Silakan coba lagi.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-storefront">
      <Script
        src={SNAP_SCRIPT_URL}
        data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || ""}
        strategy="afterInteractive"
      />

      <CheckoutHeader activeStep={isSnapActive ? 3 : 2} />

      <main className="mx-auto max-w-6xl px-4 py-5 pb-28 sm:px-6 lg:px-8 lg:py-8 lg:pb-12">
        {globalError && (
          <div
            role="alert"
            className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-danger bg-danger-tint px-4 py-3 text-sm text-danger"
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
              className="-m-2 flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-danger hover:bg-surface/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ShippingAddressForm
              formValues={formValues}
              errors={errors}
              hasAutoFillProfile={hasAutoFillProfile}
              provinsiList={provinsiList}
              kotaList={kotaList}
              isLoadingKota={isLoadingKota}
              kotaError={kotaError}
              disabled={isSubmitting}
              onFieldChange={handleFieldChange}
              onFieldBlur={handleFieldBlur}
              onProvinsiChange={handleProvinsiChange}
              onKotaChange={handleKotaChange}
              onRetryKota={() => loadKota(formValues.kodeProvinsi)}
            />
          </div>

          <aside className="space-y-4 lg:col-span-5 lg:sticky lg:top-20 lg:self-start">
            <OrderSummaryCard items={items} />
            <PaymentSummaryCard
              subtotal={subtotal}
              selectedProvinsiName={formValues.provinsi}
              ongkirData={ongkirData}
              isLoadingOngkir={isLoadingOngkir}
              ongkirError={ongkirError}
              isSubmitting={isSubmitting}
              onSubmit={handleSubmit}
              onRetryOngkir={() => loadOngkir(formValues.kodeProvinsi)}
            />
          </aside>
        </div>
      </main>

      {/* Sticky Bottom Action Bar (Mobile) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border-warm bg-surface px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(45,42,38,0.06)] lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="block text-xs text-muted-foreground">
              Total Bayar
            </span>
            <span className="block text-base font-bold tabular-nums text-primary">
              {formatRupiah(totalBayar)}
            </span>
          </div>

          <Button
            type="button"
            disabled={isSubmitting || isLoadingOngkir}
            onClick={handleSubmit}
            className="min-h-12 shrink-0 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            {isSubmitting ? (
              <>
                <Loader2
                  className="mr-2 h-4 w-4 animate-spin"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                Memproses...
              </>
            ) : (
              "Bayar Sekarang"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
