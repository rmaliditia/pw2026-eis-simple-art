"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import OrderCard from "./OrderCard";
import OrderStatusFilter from "./OrderStatusFilter";
import PesananEmptyState from "./PesananEmptyState";
import { filterOrders } from "./pesananUtils";

const IS_MIDTRANS_PROD =
  process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true";
const MIDTRANS_SNAP_SCRIPT = IS_MIDTRANS_PROD
  ? "https://app.midtrans.com/snap/snap.js"
  : "https://app.sandbox.midtrans.com/snap/snap.js";

export default function PesananClient({ initialOrders = [] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [activeTab, setActiveTab] = useState("SEMUA");
  const [searchQuery, setSearchQuery] = useState("");
  const [payingOrderId, setPayingOrderId] = useState(null);
  const [confirmOrder, setConfirmOrder] = useState(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;
    if (!clientKey || typeof document === "undefined") return;
    if (document.querySelector(`script[src="${MIDTRANS_SNAP_SCRIPT}"]`)) return;

    const script = document.createElement("script");
    script.src = MIDTRANS_SNAP_SCRIPT;
    script.setAttribute("data-client-key", clientKey);
    script.async = true;
    document.body.appendChild(script);
  }, []);

  // Sinkronisasi senyap jika ada pesanan MENUNGGU_PEMBAYARAN (memicu lazy-sync 24 jam di GET /api/pesanan)
  useEffect(() => {
    const hasPending = initialOrders.some(
      (order) => order.status === "MENUNGGU_PEMBAYARAN",
    );
    if (!hasPending) return;

    let active = true;
    fetch("/api/pesanan?limit=50", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && Array.isArray(json?.data)) {
          setOrders(json.data);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [initialOrders]);

  async function refreshOrders() {
    try {
      const res = await fetch("/api/pesanan?limit=50", { cache: "no-store" });
      if (!res.ok) return;
      const json = await res.json();
      if (Array.isArray(json?.data)) {
        setOrders(json.data);
      }
    } catch {
      // Abaikan gangguan sementara saat refresh pasca-aksi
    }
  }

  function handlePayOrder(order) {
    setFeedback(null);

    if (typeof window !== "undefined" && window.snap?.pay && order.snapToken) {
      setPayingOrderId(order.id);
      window.snap.pay(order.snapToken, {
        onSuccess: async () => {
          setPayingOrderId(null);
          await refreshOrders();
          setFeedback({
            type: "success",
            message: `Pembayaran untuk pesanan ${order.kodePesanan} berhasil diterima.`,
          });
        },
        onPending: async () => {
          setPayingOrderId(null);
          await refreshOrders();
        },
        onError: () => {
          setPayingOrderId(null);
          setFeedback({
            type: "error",
            message:
              "Pembayaran belum berhasil diproses. Silakan coba lagi beberapa saat.",
          });
        },
        onClose: async () => {
          setPayingOrderId(null);
          await refreshOrders();
        },
      });
      return;
    }

    if (order.snapRedirectUrl) {
      window.open(order.snapRedirectUrl, "_blank", "noopener,noreferrer");
      return;
    }

    setFeedback({
      type: "error",
      message:
        "Sesi pembayaran Midtrans tidak tersedia untuk pesanan ini. Silakan hubungi kami via WhatsApp.",
    });
  }

  async function handleConfirmReceive() {
    if (!confirmOrder) return;
    setIsConfirming(true);
    setFeedback(null);

    try {
      const res = await fetch(`/api/pesanan/${confirmOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "SELESAI" }),
      });

      const json = await res.json().catch(() => null);

      if (!res.ok) {
        setFeedback({
          type: "error",
          message: json?.error || "Gagal memperbarui status pesanan.",
        });
        setConfirmOrder(null);
        return;
      }

      if (json?.data) {
        setOrders((prev) =>
          prev.map((item) => (item.id === confirmOrder.id ? json.data : item)),
        );
      } else {
        await refreshOrders();
      }

      setFeedback({
        type: "success",
        message: `Pesanan ${confirmOrder.kodePesanan} telah ditandai selesai. Terima kasih telah berbelanja!`,
      });
      setConfirmOrder(null);
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi kesalahan jaringan saat mengonfirmasi pesanan.",
      });
      setConfirmOrder(null);
    } finally {
      setIsConfirming(false);
    }
  }

  const isFiltered = activeTab !== "SEMUA" || searchQuery.trim().length > 0;
  const filteredOrders = filterOrders(orders, activeTab, searchQuery);

  return (
    <div className="flex flex-col gap-4">
      <OrderStatusFilter
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        searchQuery={searchQuery}
        onChangeSearch={setSearchQuery}
      />

      {feedback?.type === "error" && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger-tint px-4 py-3 text-sm text-danger"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
          <span>{feedback.message}</span>
        </div>
      )}

      {feedback?.type === "success" && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-secondary/30 bg-secondary-tint px-4 py-3 text-sm text-secondary"
        >
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
          <span>{feedback.message}</span>
        </div>
      )}

      {filteredOrders.length === 0 ? (
        <PesananEmptyState
          isFiltered={isFiltered}
          onResetFilter={() => {
            setActiveTab("SEMUA");
            setSearchQuery("");
          }}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {filteredOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              isPaying={payingOrderId === order.id}
              onPayClick={handlePayOrder}
              onConfirmReceiveClick={setConfirmOrder}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmOrder)}
        onOpenChange={(open) => {
          if (!open) setConfirmOrder(null);
        }}
        title="Konfirmasi Pesanan Diterima?"
        description={
          confirmOrder
            ? `Pastikan paket pesanan ${confirmOrder.kodePesanan} sudah Anda terima dalam kondisi baik sebelum menyelesaikan pesanan.`
            : ""
        }
        confirmLabel="Ya, Pesanan Diterima"
        cancelLabel="Batal"
        loadingLabel="Menyelesaikan..."
        isLoading={isConfirming}
        onConfirm={handleConfirmReceive}
      />
    </div>
  );
}
