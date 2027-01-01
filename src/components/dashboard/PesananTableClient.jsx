"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Package,
  Search,
  Truck,
  X,
} from "lucide-react";

import StatusBadge, { STATUS_PESANAN_ORDER } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { cn } from "@/lib/utils";

const CONTROL =
  "min-h-11 rounded-lg font-medium transition-colors duration-150 focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const NEXT_STATUS_BY_CURRENT = {
  MENUNGGU_PEMBAYARAN: [
    {
      value: "DIBATALKAN",
      label: "Batalkan Pesanan",
      destructive: true,
    },
  ],
  LUNAS: [
    {
      value: "DIKEMAS",
      label: "Tandai Dikemas",
      destructive: false,
    },
  ],
  DIKEMAS: [
    {
      value: "DIKIRIM",
      label: "Kirim Pesanan",
      destructive: false,
    },
  ],
  DIKIRIM: [
    {
      value: "SELESAI",
      label: "Tandai Selesai",
      destructive: false,
    },
  ],
};

function buildPesananUrl(pathname, currentParams, updates) {
  const params = new URLSearchParams(currentParams.toString());

  Object.entries(updates).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      params.delete(key);
    } else {
      params.set(key, String(value));
    }
  });

  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

export default function PesananTableClient({
  data = [],
  meta = { total: 0, page: 1, limit: 10, totalPages: 1 },
  filter = { cari: "", status: "", page: 1 },
  summary = {
    totalPesanan: 0,
    perluDiproses: 0,
    dalamPengiriman: 0,
    menungguPembayaran: 0,
  },
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isNavigating, startTransition] = useTransition();

  const initialCari = filter.cari || "";
  const [cariInput, setCariInput] = useState(initialCari);
  const [syncedFilterCari, setSyncedFilterCari] = useState(initialCari);
  const [banner, setBanner] = useState(null);

  const [detailOrder, setDetailOrder] = useState(null);
  const [statusModal, setStatusModal] = useState(null);
  const [kurirInput, setKurirInput] = useState("");
  const [resiInput, setResiInput] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isFirstSearchEffect = useRef(true);

  if (initialCari !== syncedFilterCari) {
    setSyncedFilterCari(initialCari);
    setCariInput(initialCari);
  }

  useEffect(() => {
    if (isFirstSearchEffect.current) {
      isFirstSearchEffect.current = false;
      return;
    }

    const timer = setTimeout(() => {
      const normalized = cariInput.trim().replace(/\s+/g, " ");
      if (normalized === (filter.cari || "")) return;

      startTransition(() => {
        router.replace(
          buildPesananUrl(pathname, searchParams, {
            cari: normalized || null,
            page: 1,
          }),
        );
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [cariInput, filter.cari, pathname, router, searchParams]);

  const kpiItems = useMemo(
    () => [
      {
        label: "Total Pesanan",
        value: summary.totalPesanan ?? 0,
        hint: "Seluruh riwayat masuk",
        icon: Package,
      },
      {
        label: "Perlu Diproses",
        value: summary.perluDiproses ?? 0,
        hint: "Status LUNAS & DIKEMAS",
        icon: CheckCircle2,
      },
      {
        label: "Dalam Pengiriman",
        value: summary.dalamPengiriman ?? 0,
        hint: "Sedang dikirim ke pembeli",
        icon: Truck,
      },
      {
        label: "Menunggu Bayar",
        value: summary.menungguPembayaran ?? 0,
        hint: "Sinkron otomatis Midtrans",
        icon: Clock,
      },
    ],
    [summary],
  );

  function handleSelectStatus(nextStatus) {
    startTransition(() => {
      router.replace(
        buildPesananUrl(pathname, searchParams, {
          status: nextStatus || null,
          page: 1,
        }),
      );
    });
  }

  function handleResetFilter() {
    setCariInput("");
    startTransition(() => {
      router.replace(pathname);
    });
  }

  function handleGoPage(nextPage) {
    const clamped = Math.max(1, Math.min(nextPage, meta.totalPages || 1));
    startTransition(() => {
      router.push(
        buildPesananUrl(pathname, searchParams, {
          page: clamped > 1 ? clamped : null,
        }),
      );
    });
  }

  function openStatusDialog(order, target) {
    setFormError("");
    setKurirInput(order.kurir || "");
    setResiInput(order.nomorResi || "");
    setStatusModal({ order, target });
  }

  function closeStatusDialog() {
    if (submitting) return;
    setStatusModal(null);
    setFormError("");
  }

  async function handleSubmitStatus(e) {
    e.preventDefault();
    if (!statusModal) return;

    const { order, target } = statusModal;
    const payload = { status: target.value };

    if (target.value === "DIKIRIM") {
      const cleanKurir = kurirInput.trim();
      const cleanResi = resiInput.trim();
      if (!cleanKurir || !cleanResi) {
        setFormError("Nama kurir dan nomor resi wajib diisi sebelum mengirim.");
        return;
      }
      payload.kurir = cleanKurir;
      payload.nomorResi = cleanResi;
    }

    setSubmitting(true);
    setFormError("");

    try {
      const res = await fetch(`/api/pesanan/${encodeURIComponent(order.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(body?.error || "Gagal memperbarui status pesanan.");
        return;
      }

      setBanner({
        type: "success",
        message:
          body?.message ||
          `Status pesanan ${order.kodePesanan} diperbarui menjadi ${target.value}.`,
      });
      setStatusModal(null);

      startTransition(() => {
        router.refresh();
      });
    } catch {
      setFormError("Terjadi gangguan jaringan saat memperbarui status.");
    } finally {
      setSubmitting(false);
    }
  }

  const hasActiveFilter = Boolean(filter.cari || filter.status);
  const startIndex = meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const endIndex = Math.min(meta.total, meta.page * meta.limit);

  return (
    <div className="flex min-w-0 flex-col gap-5 pb-4 md:pb-0">
      {/* Header */}
      <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between md:gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Manajemen Pesanan
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola pesanan masuk, detail custom, status pengiriman, dan resi.
          </p>
        </div>
        {isNavigating && (
          <span className="text-xs font-medium text-muted-foreground" role="status">
            Memperbarui daftar...
          </span>
        )}
      </div>

      {/* Banner Feedback */}
      {banner && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-border-warm bg-surface px-4 py-3 text-sm text-foreground"
        >
          <span>{banner.message}</span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            aria-label="Tutup notifikasi"
            className={cn(CONTROL, "inline-flex items-center justify-center px-2")}
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpiItems.map((item) => {
          const Icon = item.icon;
          return (
            <Card
              key={item.label}
              className="flex flex-col gap-2 border-border-warm bg-surface p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  {item.label}
                </span>
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-admin text-foreground">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
              </div>
              <div className="text-2xl font-semibold text-foreground">
                {item.value}
              </div>
              <p className="text-xs text-muted-foreground">{item.hint}</p>
            </Card>
          );
        })}
      </div>

      {/* Toolbar Pencarian & Filter Status */}
      <Card className="flex flex-col gap-3 border-border-warm bg-surface p-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={cariInput}
              onChange={(e) => setCariInput(e.target.value)}
              placeholder="Cari kode pesanan atau nama penerima..."
              aria-label="Cari kode pesanan atau nama penerima"
              className={cn(
                CONTROL,
                "w-full border border-border-warm bg-background pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground",
              )}
            />
          </div>

          {hasActiveFilter && (
            <Button
              type="button"
              variant="outline"
              onClick={handleResetFilter}
              className={cn(CONTROL, "shrink-0 px-4")}
            >
              Reset Filter
            </Button>
          )}
        </div>

        <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => handleSelectStatus("")}
            className={cn(
              CONTROL,
              "shrink-0 rounded-full border px-4 text-xs",
              !filter.status
                ? "border-foreground bg-foreground text-background"
                : "border-border-warm bg-background text-foreground hover:bg-admin",
            )}
          >
            Semua
          </button>

          {STATUS_PESANAN_ORDER.map((statusKey) => {
            const active = filter.status === statusKey;
            return (
              <button
                key={statusKey}
                type="button"
                onClick={() => handleSelectStatus(statusKey)}
                className={cn(
                  CONTROL,
                  "shrink-0 rounded-full border px-3.5 text-xs",
                  active
                    ? "border-foreground bg-foreground text-background"
                    : "border-border-warm bg-background text-foreground hover:bg-admin",
                )}
              >
                {statusKey.replaceAll("_", " ")}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Empty State */}
      {data.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 border-border-warm bg-surface p-8 text-center">
          <Package className="size-10 text-muted-foreground" aria-hidden="true" />
          <h2 className="text-base font-semibold text-foreground">
            Belum ada pesanan yang cocok
          </h2>
          <p className="max-w-md text-sm text-muted-foreground">
            {hasActiveFilter
              ? "Coba ubah kata kunci pencarian atau reset filter status."
              : "Pesanan pembeli akan muncul di sini setelah checkout dibuat."}
          </p>
          {hasActiveFilter && (
            <Button
              type="button"
              variant="outline"
              onClick={handleResetFilter}
              className={cn(CONTROL, "px-4")}
            >
              Reset Filter
            </Button>
          )}
        </Card>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {data.map((order) => {
              const actions = NEXT_STATUS_BY_CURRENT[order.status] || [];
              return (
                <Card
                  key={order.id}
                  className="flex flex-col gap-3 border-border-warm bg-surface p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground">
                        {order.kodePesanan}
                      </p>
                      <p className="truncate text-sm text-muted-foreground">
                        {order.namaPenerima}
                      </p>
                    </div>
                    <StatusBadge type="pesanan" status={order.status} />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="block text-xs text-muted-foreground">
                        Total Bayar
                      </span>
                      <span className="font-medium text-foreground">
                        {formatRupiah(order.totalBayar)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-xs text-muted-foreground">
                        Tanggal
                      </span>
                      <span className="text-foreground">
                        {formatTanggal(order.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border-warm pt-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setDetailOrder(order)}
                      className={cn(CONTROL, "px-3 text-xs")}
                    >
                      <Eye className="mr-1.5 size-4" aria-hidden="true" />
                      Detail
                    </Button>
                    {actions.map((act) => (
                      <Button
                        key={act.value}
                        type="button"
                        variant={act.destructive ? "destructive" : "default"}
                        onClick={() => openStatusDialog(order, act)}
                        className={cn(CONTROL, "px-3 text-xs")}
                      >
                        {act.label}
                      </Button>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Desktop Table */}
          <Card className="hidden overflow-hidden border-border-warm bg-surface md:block">
            <div className="overflow-x-auto">
              <table className="w-full border-separate border-spacing-0 text-left text-sm">
                <thead>
                  <tr className="bg-admin text-xs font-semibold text-foreground">
                    <th className="sticky left-0 z-10 border-b border-border-warm bg-admin px-4 py-3">
                      Kode & Penerima
                    </th>
                    <th className="border-b border-border-warm px-4 py-3">
                      Status
                    </th>
                    <th className="border-b border-border-warm px-4 py-3">
                      Total Bayar
                    </th>
                    <th className="border-b border-border-warm px-4 py-3">
                      Pengiriman
                    </th>
                    <th className="border-b border-border-warm px-4 py-3">
                      Tanggal
                    </th>
                    <th className="sticky right-0 z-10 border-b border-border-warm bg-admin px-4 py-3 text-right">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((order) => {
                    const actions = NEXT_STATUS_BY_CURRENT[order.status] || [];
                    return (
                      <tr
                        key={order.id}
                        className="group hover:bg-admin/50"
                      >
                        <td className="sticky left-0 z-10 border-b border-border-warm bg-surface px-4 py-3 group-hover:bg-admin/50">
                          <div className="font-medium text-foreground">
                            {order.kodePesanan}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {order.namaPenerima} · {order.kota || "-"}
                          </div>
                        </td>
                        <td className="border-b border-border-warm px-4 py-3">
                          <StatusBadge type="pesanan" status={order.status} />
                        </td>
                        <td className="border-b border-border-warm px-4 py-3 font-medium text-foreground">
                          {formatRupiah(order.totalBayar)}
                        </td>
                        <td className="border-b border-border-warm px-4 py-3 text-xs text-muted-foreground">
                          {order.kurir ? (
                            <div>
                              <div className="font-medium text-foreground">
                                {order.kurir}
                              </div>
                              <div>{order.nomorResi || "-"}</div>
                            </div>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td className="border-b border-border-warm px-4 py-3 text-xs text-muted-foreground">
                          {formatTanggal(order.createdAt)}
                        </td>
                        <td className="sticky right-0 z-10 border-b border-border-warm bg-surface px-4 py-3 text-right group-hover:bg-admin/50">
                          <div className="inline-flex items-center justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setDetailOrder(order)}
                              className={cn(CONTROL, "px-3 text-xs")}
                            >
                              <Eye className="mr-1.5 size-4" aria-hidden="true" />
                              Detail
                            </Button>
                            {actions.map((act) => (
                              <Button
                                key={act.value}
                                type="button"
                                variant={act.destructive ? "destructive" : "default"}
                                onClick={() => openStatusDialog(order, act)}
                                className={cn(CONTROL, "px-3 text-xs")}
                              >
                                {act.label}
                              </Button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Pagination */}
          <div className="flex flex-col items-center gap-3 rounded-xl border border-border-warm bg-surface px-4 py-3 text-sm md:flex-row md:justify-between">
            <p className="text-muted-foreground">
              Menampilkan{" "}
              <span className="font-medium text-foreground">
                {startIndex}-{endIndex}
              </span>{" "}
              dari{" "}
              <span className="font-medium text-foreground">{meta.total}</span>{" "}
              pesanan
            </p>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={meta.page <= 1}
                onClick={() => handleGoPage(meta.page - 1)}
                aria-label="Halaman sebelumnya"
                className={cn(CONTROL, "size-11 p-0")}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <span className="px-2 text-xs font-medium text-foreground">
                Halaman {meta.page} / {meta.totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                disabled={meta.page >= meta.totalPages}
                onClick={() => handleGoPage(meta.page + 1)}
                aria-label="Halaman berikutnya"
                className={cn(CONTROL, "size-11 p-0")}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Modal Detail Pesanan */}
      {detailOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-pesanan-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setDetailOrder(null)}
        >
          <Card
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border-border-warm bg-surface p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-border-warm pb-3">
              <div>
                <h2
                  id="detail-pesanan-title"
                  className="text-lg font-semibold text-foreground"
                >
                  {detailOrder.kodePesanan}
                </h2>
                <p className="text-xs text-muted-foreground">
                  Dibuat {formatTanggal(detailOrder.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge type="pesanan" status={detailOrder.status} />
                <button
                  type="button"
                  onClick={() => setDetailOrder(null)}
                  aria-label="Tutup detail pesanan"
                  className={cn(CONTROL, "inline-flex size-11 items-center justify-center")}
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div className="rounded-lg border border-border-warm p-3">
                <h3 className="text-xs font-semibold text-muted-foreground">
                  Penerima & Kontak
                </h3>
                <p className="mt-1 font-medium text-foreground">
                  {detailOrder.namaPenerima}
                </p>
                <p className="text-xs text-muted-foreground">
                  {detailOrder.noHpPenerima}
                </p>
                {detailOrder.user?.email && (
                  <p className="text-xs text-muted-foreground">
                    Akun: {detailOrder.user.email}
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-border-warm p-3">
                <h3 className="text-xs font-semibold text-muted-foreground">
                  Alamat Pengiriman
                </h3>
                <p className="mt-1 text-foreground">
                  {detailOrder.alamatLengkap}
                </p>
                <p className="text-xs text-muted-foreground">
                  {detailOrder.kota}, {detailOrder.provinsi}
                </p>
                {detailOrder.kurir && (
                  <p className="mt-1 text-xs font-medium text-foreground">
                    {detailOrder.kurir} · {detailOrder.nomorResi || "-"}
                  </p>
                )}
              </div>
            </div>

            {detailOrder.catatanPembeli && (
              <div className="mt-3 rounded-lg border border-border-warm bg-admin/40 p-3 text-xs">
                <span className="font-semibold text-foreground">
                  Catatan Pembeli:{" "}
                </span>
                <span className="text-muted-foreground">
                  {detailOrder.catatanPembeli}
                </span>
              </div>
            )}

            <div className="mt-4">
              <h3 className="mb-2 text-xs font-semibold text-muted-foreground">
                Item Pesanan
              </h3>
              <div className="divide-y divide-border-warm rounded-lg border border-border-warm">
                {(detailOrder.detailPesanan || []).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 p-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">
                        {item.namaProdukSnapshot}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.jumlah} × {formatRupiah(item.hargaSnapshot)}
                        {item.pilihanWarna ? ` · Warna: ${item.pilihanWarna}` : ""}
                      </p>
                      {item.catatanCustom && (
                        <p className="mt-1 text-xs text-foreground">
                          Custom: {item.catatanCustom}
                        </p>
                      )}
                    </div>
                    <div className="shrink-0 font-medium text-foreground">
                      {formatRupiah(item.subtotalItem)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-1 border-t border-border-warm pt-3 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatRupiah(detailOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Ongkos Kirim</span>
                <span>{formatRupiah(detailOrder.ongkosKirim)}</span>
              </div>
              <div className="flex justify-between pt-1 text-base font-semibold text-foreground">
                <span>Total Bayar</span>
                <span>{formatRupiah(detailOrder.totalBayar)}</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Modal Ubah Status */}
      {statusModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ubah-status-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={closeStatusDialog}
        >
          <Card
            className="w-full max-w-md border-border-warm bg-surface p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="ubah-status-title"
              className="text-lg font-semibold text-foreground"
            >
              {statusModal.target.label}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Pesanan{" "}
              <span className="font-medium text-foreground">
                {statusModal.order.kodePesanan}
              </span>{" "}
              akan diubah menjadi{" "}
              <span className="font-medium text-foreground">
                {statusModal.target.value}
              </span>
              .
            </p>

            {statusModal.target.value === "DIBATALKAN" && (
              <p className="mt-2 rounded-lg border border-danger/40 bg-danger/10 p-3 text-xs text-danger">
                Transaksi Midtrans akan di-expire dan stok produk (jika sudah
                terpotong) akan dikembalikan otomatis.
              </p>
            )}

            <form onSubmit={handleSubmitStatus} className="mt-4 space-y-3">
              {statusModal.target.value === "DIKIRIM" && (
                <>
                  <div>
                    <label
                      htmlFor="input-kurir"
                      className="mb-1 block text-xs font-medium text-foreground"
                    >
                      Nama Kurir (wajib)
                    </label>
                    <input
                      id="input-kurir"
                      type="text"
                      maxLength={50}
                      required
                      value={kurirInput}
                      onChange={(e) => setKurirInput(e.target.value)}
                      placeholder="Contoh: J&T, JNE, SPX"
                      className={cn(
                        CONTROL,
                        "w-full border border-border-warm bg-background px-3 text-sm text-foreground",
                      )}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="input-resi"
                      className="mb-1 block text-xs font-medium text-foreground"
                    >
                      Nomor Resi (wajib)
                    </label>
                    <input
                      id="input-resi"
                      type="text"
                      maxLength={100}
                      required
                      value={resiInput}
                      onChange={(e) => setResiInput(e.target.value)}
                      placeholder="Masukkan nomor resi pengiriman"
                      className={cn(
                        CONTROL,
                        "w-full border border-border-warm bg-background px-3 text-sm text-foreground",
                      )}
                    />
                  </div>
                </>
              )}

              {formError && (
                <p role="alert" className="text-xs font-medium text-danger">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={closeStatusDialog}
                  className={cn(CONTROL, "px-4")}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  variant={statusModal.target.destructive ? "destructive" : "default"}
                  disabled={submitting}
                  className={cn(CONTROL, "px-4")}
                >
                  {submitting ? "Menyimpan..." : "Konfirmasi"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}

