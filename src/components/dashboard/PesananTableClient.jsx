"use client";

import { useMemo, useState } from "react";
import { Eye, PackageCheck, Search, Truck, XCircle } from "lucide-react";
import StatusBadge, {
  STATUS_PESANAN_CONFIG,
  STATUS_PESANAN_ORDER,
} from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const INITIAL_PESANAN = [
  {
    id: "psn-001",
    kodePesanan: "ESA-20261228-001",
    createdAt: "2026-12-28T09:15:00.000Z",
    namaPenerima: "Siti Rahma",
    noHpPenerima: "081234567890",
    provinsi: "JAWA BARAT",
    kota: "KABUPATEN KUNINGAN",
    alamatLengkap: "Dusun Cimuda No.12, Kec. Ciawigebang",
    subtotal: 196000,
    ongkosKirim: 12000,
    totalBayar: 208000,
    status: "LUNAS",
    kurir: null,
    nomorResi: null,
    items: [
      {
        id: "itm-1",
        namaProdukSnapshot: "Boneka Kelinci Amigurumi",
        jumlah: 1,
        subtotalItem: 196000,
        pilihanWarna: "Krem",
        catatanCustom: "Tambah pita warna sage di leher",
        isCustomKhusus: false,
        isAktif: true,
      },
    ],
  },
  {
    id: "psn-002",
    kodePesanan: "ESA-20261227-004",
    createdAt: "2026-12-27T14:20:00.000Z",
    namaPenerima: "Rina Kusuma",
    noHpPenerima: "081398765432",
    provinsi: "DKI JAKARTA",
    kota: "KOTA JAKARTA SELATAN",
    alamatLengkap: "Jl. Tebet Barat Dalam No. 8",
    subtotal: 185000,
    ongkosKirim: 15000,
    totalBayar: 200000,
    status: "DIKEMAS",
    kurir: null,
    nomorResi: null,
    items: [
      {
        id: "itm-2",
        namaProdukSnapshot: "Custom Order - Boneka Karakter (CO-014)",
        jumlah: 1,
        subtotalItem: 185000,
        pilihanWarna: "Terakota",
        catatanCustom: "Tinggi ±25 cm sesuai WA",
        isCustomKhusus: true,
        isAktif: true,
      },
    ],
  },
  {
    id: "psn-003",
    kodePesanan: "ESA-20261229-002",
    createdAt: "2026-12-29T08:05:00.000Z",
    namaPenerima: "Budi Santoso",
    noHpPenerima: "085711223344",
    provinsi: "JAWA BARAT",
    kota: "KOTA BANDUNG",
    alamatLengkap: "Jl. Sukajadi No. 45",
    subtotal: 118750,
    ongkosKirim: 12000,
    totalBayar: 130750,
    status: "MENUNGGU_PEMBAYARAN",
    kurir: null,
    nomorResi: null,
    items: [
      {
        id: "itm-3",
        namaProdukSnapshot: "Dompet Rajut Bunga",
        jumlah: 1,
        subtotalItem: 118750,
        pilihanWarna: "Sage",
        catatanCustom: "",
        isCustomKhusus: false,
        isAktif: true,
      },
    ],
  },
  {
    id: "psn-004",
    kodePesanan: "ESA-20261225-009",
    createdAt: "2026-12-25T11:30:00.000Z",
    namaPenerima: "Dewi Lestari",
    noHpPenerima: "082155667788",
    provinsi: "JAWA TENGAH",
    kota: "KOTA SEMARANG",
    alamatLengkap: "Jl. Pandanaran No. 19",
    subtotal: 165000,
    ongkosKirim: 15000,
    totalBayar: 180000,
    status: "DIKIRIM",
    kurir: "J&T Express",
    nomorResi: "JP1234567890",
    items: [
      {
        id: "itm-4",
        namaProdukSnapshot: "Tas Selempang Rajut",
        jumlah: 1,
        subtotalItem: 165000,
        pilihanWarna: "Krem",
        catatanCustom: "Furing rapi",
        isCustomKhusus: false,
        isAktif: true,
      },
    ],
  },
];

const PAGE_SIZE = 5;
const fmtIDR = (v) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(v) || 0);
const fmtDate = (iso) =>
  iso
    ? new Intl.DateTimeFormat("id-ID", {
        dateStyle: "medium",
        timeZone: "Asia/Jakarta",
      }).format(new Date(iso))
    : "-";

export default function PesananTableClient() {
  const [orders, setOrders] = useState(INITIAL_PESANAN);
  const [statusFilter, setStatusFilter] = useState("SEMUA");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [detailOrder, setDetailOrder] = useState(null);
  const [shipOrder, setShipOrder] = useState(null);
  const [kurir, setKurir] = useState("");
  const [resi, setResi] = useState("");
  const [shipError, setShipError] = useState("");
  const [cancelOrder, setCancelOrder] = useState(null);
  const [notice, setNotice] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter(
      (o) =>
        (statusFilter === "SEMUA" || o.status === statusFilter) &&
        (!q ||
          o.kodePesanan.toLowerCase().includes(q) ||
          o.namaPenerima.toLowerCase().includes(q) ||
          o.kota.toLowerCase().includes(q)),
    );
  }, [orders, statusFilter, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const items = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const setStatus = (id, from, next, extra = {}) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id && o.status === from ? { ...o, status: next, ...extra } : o,
      ),
    );
    setNotice(
      `Status diperbarui ke ${STATUS_PESANAN_CONFIG[next]?.label || next} (pratinjau UI).`,
    );
  };

  const submitShip = (e) => {
    e.preventDefault();
    if (!kurir.trim() || !resi.trim()) {
      setShipError("Kurir dan nomor resi wajib diisi.");
      return;
    }
    setStatus(shipOrder.id, "DIKEMAS", "DIKIRIM", {
      kurir: kurir.trim(),
      nomorResi: resi.trim(),
    });
    setShipOrder(null);
  };

  const toggleCustom = (orderId, itemId) => {
    const mapItems = (list) =>
      list.map((it) => (it.id === itemId ? { ...it, isAktif: !it.isAktif } : it));
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, items: mapItems(o.items) } : o)),
    );
    setDetailOrder((prev) =>
      prev && prev.id === orderId ? { ...prev, items: mapItems(prev.items) } : prev,
    );
    setNotice("Status aktif produk custom khusus diperbarui (pratinjau UI).");
  };

  const renderActions = (o, mobile = false) => (
    <div
      className={
        mobile ? "flex flex-wrap gap-2 pt-1" : "flex flex-wrap justify-end gap-2"
      }
    >
      <Button
        type="button"
        variant="outline"
        onClick={() => setDetailOrder(o)}
        className={cn("min-h-11 border-border-control text-xs", mobile && "flex-1")}
      >
        {!mobile && <Eye className="mr-1.5 size-4" aria-hidden="true" />}
        Detail
      </Button>
      {o.status === "MENUNGGU_PEMBAYARAN" && (
        <Button
          type="button"
          variant="outline"
          onClick={() => setCancelOrder(o)}
          className={cn("min-h-11 border-danger text-xs text-danger", mobile && "flex-1")}
        >
          {!mobile && <XCircle className="mr-1.5 size-4" aria-hidden="true" />}
          Batalkan
        </Button>
      )}
      {o.status === "LUNAS" && (
        <Button
          type="button"
          onClick={() => setStatus(o.id, "LUNAS", "DIKEMAS")}
          className={cn(
            "min-h-11 bg-primary text-xs text-white hover:bg-primary-hover",
            mobile && "flex-1",
          )}
        >
          {!mobile && <PackageCheck className="mr-1.5 size-4" aria-hidden="true" />}
          Kemaskan
        </Button>
      )}
      {o.status === "DIKEMAS" && (
        <Button
          type="button"
          onClick={() => {
            setShipOrder(o);
            setKurir(o.kurir || "");
            setResi(o.nomorResi || "");
            setShipError("");
          }}
          className={cn(
            "min-h-11 bg-primary text-xs text-white hover:bg-primary-hover",
            mobile && "flex-1",
          )}
        >
          {!mobile && <Truck className="mr-1.5 size-4" aria-hidden="true" />}
          Kirim & Resi
        </Button>
      )}
      {o.status === "DIKIRIM" && (
        <Button
          type="button"
          variant="outline"
          onClick={() => setStatus(o.id, "DIKIRIM", "SELESAI")}
          className={cn("min-h-11 border-secondary text-xs text-secondary", mobile && "flex-1")}
        >
          Tandai Selesai
        </Button>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-secondary bg-secondary-tint px-4 py-3 text-sm text-secondary"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="min-h-11 rounded-lg px-2 text-xs font-medium underline"
          >
            Tutup
          </button>
        </div>
      )}

      <div className="space-y-3 rounded-xl border border-border-warm bg-surface p-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-(--text-muted)"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Cari kode pesanan, nama penerima, atau kota..."
            aria-label="Cari pesanan"
            className="min-h-11 border-border-control pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter status pesanan">
          {["SEMUA", ...STATUS_PESANAN_ORDER].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={cn(
                "min-h-11 rounded-full border px-3.5 text-xs font-medium transition-colors",
                statusFilter === st
                  ? "border-primary bg-primary text-white"
                  : "border-border-control bg-surface text-(--text-primary) hover:bg-admin",
              )}
            >
              {st === "SEMUA" ? "Semua" : STATUS_PESANAN_CONFIG[st]?.label || st}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-border-warm bg-surface p-8 text-center">
          <p className="text-base font-medium text-(--text-primary)">
            Tidak ada pesanan yang cocok
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setStatusFilter("SEMUA");
              setQuery("");
              setPage(1);
            }}
            className="mt-4 min-h-11 border-border-control"
          >
            Reset Filter
          </Button>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-xl border border-border-warm bg-surface md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border-warm bg-admin text-xs font-medium text-(--text-muted)">
                  <th className="px-4 py-3">Kode / Penerima</th>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Total Bayar</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Resi</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-warm">
                {items.map((o) => (
                  <tr key={o.id} className="hover:bg-admin/50">
                    <td className="px-4 py-3 font-medium text-(--text-primary)">
                      {o.kodePesanan}
                      <div className="text-xs font-normal text-(--text-muted)">
                        {o.namaPenerima} · {o.kota}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-(--text-muted)">
                      {fmtDate(o.createdAt)}
                    </td>
                    <td className="px-4 py-3 font-semibold tabular-nums">
                      {fmtIDR(o.totalBayar)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-(--text-muted)">
                      {o.kurir && o.nomorResi ? `${o.kurir} · ${o.nomorResi}` : "-"}
                    </td>
                    <td className="px-4 py-3 text-right">{renderActions(o)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 gap-3 md:hidden">
            {items.map((o) => (
              <div
                key={o.id}
                className="space-y-3 rounded-xl border border-border-warm bg-surface p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">{o.kodePesanan}</p>
                    <p className="text-xs text-(--text-muted)">
                      {o.namaPenerima} · {fmtDate(o.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={o.status} />
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-(--text-muted)">Total Bayar</span>
                    <p className="font-semibold tabular-nums">
                      {fmtIDR(o.totalBayar)}
                    </p>
                  </div>
                  <div>
                    <span className="text-(--text-muted)">Resi</span>
                    <p>
                      {o.kurir && o.nomorResi ? `${o.kurir} · ${o.nomorResi}` : "-"}
                    </p>
                  </div>
                </div>
                {renderActions(o, true)}
              </div>
            ))}
          </div>
        </>
      )}

      <div className="flex items-center justify-between gap-3 rounded-xl border border-border-warm bg-surface px-4 py-3 text-sm">
        <span className="text-xs text-(--text-muted)">
          Halaman {safePage} dari {totalPages} ({filtered.length} pesanan)
        </span>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="min-h-11 border-border-control"
          >
            Sebelumnya
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="min-h-11 border-border-control"
          >
            Berikutnya
          </Button>
        </div>
      </div>

      <Dialog
        open={Boolean(detailOrder)}
        onOpenChange={(open) => !open && setDetailOrder(null)}
      >
        <DialogContent className="max-w-lg bg-surface">
          <DialogHeader>
            <DialogTitle>Detail Pesanan {detailOrder?.kodePesanan}</DialogTitle>
            <DialogDescription>
              {detailOrder?.namaPenerima} · {detailOrder?.noHpPenerima}
            </DialogDescription>
          </DialogHeader>
          {detailOrder && (
            <div className="space-y-3 text-sm">
              <div className="rounded-lg border border-border-warm bg-admin p-3">
                <p className="text-xs font-medium text-(--text-muted)">
                  Alamat Pengiriman
                </p>
                <p className="mt-1">
                  {detailOrder.alamatLengkap}, {detailOrder.kota},{" "}
                  {detailOrder.provinsi}
                </p>
              </div>
              {detailOrder.items.map((it) => (
                <div
                  key={it.id}
                  className="rounded-lg border border-border-warm p-3"
                >
                  <div className="flex justify-between gap-2">
                    <p className="font-medium">{it.namaProdukSnapshot}</p>
                    <span className="text-xs font-semibold tabular-nums">
                      {fmtIDR(it.subtotalItem)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-(--text-muted)">
                    Jumlah: {it.jumlah} · Warna: {it.pilihanWarna || "-"}
                  </p>
                  <p className="mt-1 text-xs">
                    Catatan custom: {it.catatanCustom || "-"}
                  </p>
                  {it.isCustomKhusus && (
                    <div className="mt-2 flex items-center justify-between gap-2 rounded-md bg-admin px-2.5 py-2 text-xs">
                      <span>
                        Produk khusus (stok = 1):{" "}
                        <strong>{it.isAktif ? "Aktif" : "Nonaktif"}</strong>
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => toggleCustom(detailOrder.id, it.id)}
                        className="min-h-11 border-border-control text-xs"
                      >
                        {it.isAktif ? "Nonaktifkan" : "Aktifkan"}
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDetailOrder(null)}
              className="min-h-11 border-border-control"
            >
              Tutup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(shipOrder)}
        onOpenChange={(open) => !open && setShipOrder(null)}
      >
        <DialogContent className="max-w-md bg-surface">
          <DialogHeader>
            <DialogTitle>Kirim Pesanan {shipOrder?.kodePesanan}</DialogTitle>
            <DialogDescription>
              Wajib mengisi kurir dan nomor resi untuk mengubah status menjadi
              Dikirim.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitShip} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="kurir-input">Kurir</Label>
              <Input
                id="kurir-input"
                value={kurir}
                onChange={(e) => setKurir(e.target.value)}
                placeholder="Contoh: J&T Express"
                className="min-h-11 border-border-control"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="resi-input">Nomor Resi</Label>
              <Input
                id="resi-input"
                value={resi}
                onChange={(e) => setResi(e.target.value)}
                placeholder="Masukkan nomor resi"
                className="min-h-11 border-border-control"
              />
            </div>
            {shipError && (
              <p className="text-xs font-medium text-danger">{shipError}</p>
            )}
            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShipOrder(null)}
                className="min-h-11 border-border-control"
              >
                Batal
              </Button>
              <Button
                type="submit"
                className="min-h-11 bg-primary text-white hover:bg-primary-hover"
              >
                Simpan & Tandai Dikirim
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(cancelOrder)}
        onOpenChange={(open) => !open && setCancelOrder(null)}
        title="Batalkan Pesanan?"
        description={`Pesanan ${cancelOrder?.kodePesanan || ""} masih berstatus Menunggu Pembayaran. Lanjutkan pembatalan?`}
        confirmText="Ya, Batalkan"
        cancelText="Kembali"
        variant="destructive"
        onConfirm={() => {
          setStatus(cancelOrder.id, "MENUNGGU_PEMBAYARAN", "DIBATALKAN");
          setCancelOrder(null);
        }}
      />
    </div>
  );
}