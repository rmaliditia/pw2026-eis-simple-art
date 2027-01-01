import { formatRupiah as formatRupiahLib, formatTanggal } from "@/lib/format";

export const ORDER_FILTER_TABS = [
  { key: "SEMUA", label: "Semua" },
  { key: "MENUNGGU_PEMBAYARAN", label: "Menunggu Bayar" },
  { key: "DIPROSES", label: "Diproses" },
  { key: "DIKIRIM", label: "Dikirim" },
  { key: "SELESAI", label: "Selesai" },
];

export function filterOrdersByTab(orders, tabKey) {
  if (!Array.isArray(orders)) return [];
  if (tabKey === "SEMUA") return orders;
  if (tabKey === "DIPROSES") {
    return orders.filter(
      (order) => order.status === "LUNAS" || order.status === "DIKEMAS",
    );
  }
  return orders.filter((order) => order.status === tabKey);
}

export function formatRupiah(amount) {
  return formatRupiahLib(amount);
}

export function formatTanggalPesanan(dateInput) {
  if (!dateInput) return "-";
  return formatTanggal(dateInput);
}

export function buildWaHelpUrl(kodePesanan) {
  const message = `Halo Ei's Simple Art, saya membutuhkan bantuan terkait pesanan ${kodePesanan}.`;
  return `https://wa.me/6288270883456?text=${encodeURIComponent(message)}`;
}
