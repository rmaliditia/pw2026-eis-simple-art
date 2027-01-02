import { formatRupiah as formatRupiahLib, formatTanggal } from "@/lib/format";

export const ORDER_FILTER_TABS = [
  { key: "SEMUA", label: "Semua" },
  { key: "MENUNGGU_PEMBAYARAN", label: "Menunggu Bayar" },
  { key: "DIPROSES", label: "Diproses" },
  { key: "DIKIRIM", label: "Dikirim" },
  { key: "SELESAI", label: "Selesai" },
  { key: "DIBATALKAN", label: "Dibatalkan" },
  { key: "KADALUARSA", label: "Kedaluwarsa" },
];

export function filterOrders(orders, tabKey, searchQuery = "") {
  if (!Array.isArray(orders)) return [];

  const normalizedQuery = searchQuery.trim().toLowerCase();

  return orders.filter((order) => {
    const matchTab =
      tabKey === "SEMUA"
        ? true
        : tabKey === "DIPROSES"
          ? order.status === "LUNAS" || order.status === "DIKEMAS"
          : order.status === tabKey;

    if (!matchTab) return false;
    if (!normalizedQuery) return true;

    const kodeMatch = order.kodePesanan
      ?.toLowerCase()
      .includes(normalizedQuery);
    const penerimaMatch = order.namaPenerima
      ?.toLowerCase()
      .includes(normalizedQuery);
    const produkMatch = Array.isArray(order.detailPesanan)
      ? order.detailPesanan.some((item) =>
          item.namaProdukSnapshot?.toLowerCase().includes(normalizedQuery),
        )
      : false;

    return Boolean(kodeMatch || penerimaMatch || produkMatch);
  });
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
