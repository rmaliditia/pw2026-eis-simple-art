"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, X } from "lucide-react";

import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { cn } from "@/lib/utils";
import OrderCardList from "./OrderCardList";
import OrderDetailDialog from "./OrderDetailDialog";
import OrderEmptyState from "./OrderEmptyState";
import OrderKpiCards from "./OrderKpiCards";
import OrderPagination from "./OrderPagination";
import OrderShipDialog from "./OrderShipDialog";
import OrderTable from "./OrderTable";
import OrderToolbar from "./OrderToolbar";
import { adaFilterPesanan, CONTROL, kirimPesanan } from "./orderUtils";

const DURASI_NOTIFIKASI_MS = 5000;

const KONFIG_KONFIRMASI = {
  kemas: {
    statusTujuan: "DIKEMAS",
    title: "Tandai Pesanan Dikemas?",
    description: (pesanan) =>
      `Pesanan ${pesanan.kodePesanan} atas nama ${pesanan.namaPenerima} akan dipindahkan ke status Dikemas dan siap menunggu input kurir serta nomor resi.`,
    confirmLabel: "Ya, Tandai Dikemas",
    loadingLabel: "Memproses...",
    variant: "confirm",
    suksesMsg: (pesanan) =>
      `Pesanan ${pesanan.kodePesanan} berhasil ditandai sedang dikemas.`,
  },
  selesai: {
    statusTujuan: "SELESAI",
    title: "Tandai Pesanan Selesai?",
    description: (pesanan) =>
      `Pastikan paket pesanan ${pesanan.kodePesanan} sudah diterima oleh ${pesanan.namaPenerima}. Status Selesai tidak dapat diubah kembali.`,
    confirmLabel: "Ya, Tandai Selesai",
    loadingLabel: "Memproses...",
    variant: "confirm",
    suksesMsg: (pesanan) =>
      `Pesanan ${pesanan.kodePesanan} berhasil ditandai selesai.`,
  },
  batalkan: {
    statusTujuan: "DIBATALKAN",
    title: "Batalkan Pesanan Ini?",
    description: (pesanan) =>
      `Pesanan ${pesanan.kodePesanan} yang belum dibayar akan dibatalkan dan stok produk akan dikembalikan otomatis. Tindakan ini tidak dapat dibatalkan.`,
    confirmLabel: "Ya, Batalkan",
    loadingLabel: "Membatalkan...",
    variant: "destructive",
    suksesMsg: (pesanan) =>
      `Pesanan ${pesanan.kodePesanan} berhasil dibatalkan.`,
  },
};

export default function OrderTableClient({
  data = [],
  meta = { total: 0, page: 1, limit: 10, totalPages: 1 },
  filter,
  summary,
  indexPesanan = null,
}) {
  const router = useRouter();
  const notifTimerRef = useRef(null);

  const [detailPesanan, setDetailPesanan] = useState(null);
  const [shipPesanan, setShipPesanan] = useState(null);
  const [konfirmasi, setKonfirmasi] = useState(null);
  const [submittingKonfirmasi, setSubmittingKonfirmasi] = useState(false);
  const [errorKonfirmasi, setErrorKonfirmasi] = useState("");
  const [pesanSukses, setPesanSukses] = useState("");

  useEffect(() => {
    return () => {
      if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
    };
  }, []);

  function tampilkanSukses(pesan) {
    setPesanSukses(pesan);
    if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
    notifTimerRef.current = setTimeout(() => {
      setPesanSukses("");
    }, DURASI_NOTIFIKASI_MS);
  }

  function tutupSukses() {
    if (notifTimerRef.current) clearTimeout(notifTimerRef.current);
    setPesanSukses("");
  }

  function bukaDetail(pesanan) {
    setDetailPesanan(pesanan);
  }

  function bukaKonfirmasi(tipe, pesanan) {
    setDetailPesanan(null);
    setErrorKonfirmasi("");
    setKonfirmasi({ tipe, pesanan });
  }

  function bukaKemas(pesanan) {
    bukaKonfirmasi("kemas", pesanan);
  }

  function bukaKirim(pesanan) {
    setDetailPesanan(null);
    setShipPesanan(pesanan);
  }

  function bukaSelesai(pesanan) {
    bukaKonfirmasi("selesai", pesanan);
  }

  function bukaBatalkan(pesanan) {
    bukaKonfirmasi("batalkan", pesanan);
  }

  async function eksekusiKonfirmasi() {
    if (!konfirmasi || submittingKonfirmasi) return;

    const { tipe, pesanan } = konfirmasi;
    const cfg = KONFIG_KONFIRMASI[tipe];
    if (!cfg) return;

    setErrorKonfirmasi("");
    setSubmittingKonfirmasi(true);

    try {
      await kirimPesanan(`/api/pesanan/${pesanan.id}`, "PATCH", {
        status: cfg.statusTujuan,
      });
      setKonfirmasi(null);
      tampilkanSukses(cfg.suksesMsg(pesanan));
      router.refresh();
    } catch (err) {
      setErrorKonfirmasi(
        err?.summary || err?.message || "Gagal memperbarui status pesanan.",
      );
    } finally {
      setSubmittingKonfirmasi(false);
    }
  }

  function handleShipSuccess({ pesanan, kurir, nomorResi }) {
    setShipPesanan(null);
    tampilkanSukses(
      `Pesanan ${pesanan.kodePesanan} dikirim via ${kurir} (${nomorResi}).`,
    );
    router.refresh();
  }

  const aksiBaris = {
    onDetail: bukaDetail,
    onKemas: bukaKemas,
    onKirim: bukaKirim,
    onSelesai: bukaSelesai,
    onBatalkan: bukaBatalkan,
  };

  const adaFilter = adaFilterPesanan(filter);
  const konfigAktif = konfirmasi ? KONFIG_KONFIRMASI[konfirmasi.tipe] : null;

  return (
    <div className="flex min-w-0 flex-col gap-5 pb-4 md:pb-0">
      {/* Page Header */}
      <header className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          Pesanan
        </h1>
        <p className="text-sm text-muted-foreground">
          Kelola pesanan masuk, proses pengemasan, dan pengiriman ke pembeli.
        </p>
      </header>

      {/* Banner Notifikasi Sukses */}
      {pesanSukses && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-xl border border-success-text/25 bg-success-tint px-4 py-2.5 text-sm text-success-text"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <CheckCircle2
              size={18}
              strokeWidth={1.75}
              aria-hidden="true"
              className="shrink-0"
            />
            <p className="font-medium break-words">{pesanSukses}</p>
          </div>

          <button
            type="button"
            onClick={tutupSukses}
            aria-label="Tutup notifikasi"
            className={cn(
              CONTROL,
              "inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-success-text transition-colors hover:bg-surface/60",
            )}
          >
            <X size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* 4 Kartu KPI Alur Pemenuhan */}
      <OrderKpiCards summary={summary} />

      {/* Toolbar Pencarian, Chip Cepat Mobile, Urutkan & Filter */}
      <OrderToolbar
        filter={filter}
        indexPesanan={indexPesanan}
        totalPesanan={meta.total}
      />

      {/* Daftar Pesanan / Empty State */}
      {data.length === 0 ? (
        <OrderEmptyState adaFilter={adaFilter} resetHref="/dashboard/pesanan" />
      ) : (
        <div className="flex min-w-0 flex-col gap-3">
          <OrderCardList data={data} {...aksiBaris} />
          <OrderTable
            data={data}
            page={meta.page}
            limit={meta.limit}
            {...aksiBaris}
          />
          <OrderPagination
            total={meta.total}
            page={meta.page}
            limit={meta.limit}
            totalPages={meta.totalPages}
            filter={filter}
          />
        </div>
      )}

      {/* Modal Detail Pesanan */}
      <OrderDetailDialog
        open={Boolean(detailPesanan)}
        onOpenChange={(open) => {
          if (!open) setDetailPesanan(null);
        }}
        pesanan={detailPesanan}
        onKemas={bukaKemas}
        onKirim={bukaKirim}
        onSelesai={bukaSelesai}
        onBatalkan={bukaBatalkan}
      />

      {/* Modal Input Kurir & Nomor Resi */}
      <OrderShipDialog
        open={Boolean(shipPesanan)}
        onOpenChange={(open) => {
          if (!open) setShipPesanan(null);
        }}
        pesanan={shipPesanan}
        onSuccess={handleShipSuccess}
      />

      {/* Modal Konfirmasi Perubahan Status (Kemas / Selesai / Batalkan) */}
      <ConfirmDialog
        open={Boolean(konfirmasi)}
        onOpenChange={(open) => {
          if (!open && !submittingKonfirmasi) {
            setErrorKonfirmasi("");
            setKonfirmasi(null);
          }
        }}
        variant={konfigAktif?.variant ?? "confirm"}
        title={konfigAktif?.title ?? ""}
        description={
          konfigAktif && konfirmasi?.pesanan
            ? konfigAktif.description(konfirmasi.pesanan)
            : ""
        }
        error={errorKonfirmasi}
        confirmLabel={konfigAktif?.confirmLabel ?? "Konfirmasi"}
        loadingLabel={konfigAktif?.loadingLabel ?? "Memproses..."}
        isLoading={submittingKonfirmasi}
        onConfirm={eksekusiKonfirmasi}
      />
    </div>
  );
}
