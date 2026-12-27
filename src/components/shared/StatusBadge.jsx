import {
  CircleCheck,
  CircleX,
  Clock,
  Package,
  PackageCheck,
  TimerOff,
  Truck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const STATUS_PESANAN_ORDER = [
  "MENUNGGU_PEMBAYARAN",
  "LUNAS",
  "DIKEMAS",
  "DIKIRIM",
  "SELESAI",
  "DIBATALKAN",
  "KADALUARSA",
];

export const STATUS_PESANAN_CONFIG = {
  MENUNGGU_PEMBAYARAN: {
    label: "Menunggu Pembayaran",
    className: "bg-warning-bg text-warning-text",
    Icon: Clock,
  },
  LUNAS: {
    label: "Lunas",
    className: "bg-success-bg text-success-text",
    Icon: CircleCheck,
  },
  DIKEMAS: {
    label: "Dikemas",
    className: "bg-info-bg text-info-text",
    Icon: Package,
  },
  DIKIRIM: {
    label: "Dikirim",
    className: "bg-shipped-bg text-shipped-text",
    Icon: Truck,
  },
  SELESAI: {
    label: "Selesai",
    className: "bg-secondary-tint text-secondary",
    Icon: PackageCheck,
  },
  DIBATALKAN: {
    label: "Dibatalkan",
    className: "bg-danger-tint text-danger",
    Icon: CircleX,
  },
  KADALUARSA: {
    label: "Kedaluwarsa",
    className: "bg-expired-bg text-expired-text",
    Icon: TimerOff,
  },
};

export function getStatusPesananConfig(status) {
  return (
    STATUS_PESANAN_CONFIG[status] ?? {
      label: status || "Tidak Diketahui",
      className: "bg-expired-bg text-expired-text",
      Icon: Clock,
    }
  );
}

/**
 * Badge status pesanan bersama untuk /pesanan dan /dashboard/pesanan.
 * Contoh: <StatusBadge status={pesanan.status} />
 */
export function StatusBadge({ status, showIcon = true, className }) {
  const { label, className: toneClassName, Icon } =
    getStatusPesananConfig(status);

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-auto gap-1.5 border-transparent px-2.5 py-1 text-xs font-medium",
        toneClassName,
        className,
      )}
    >
      {showIcon && <Icon className="size-3.5 shrink-0" aria-hidden="true" />}
      <span>{label}</span>
    </Badge>
  );
}

export default StatusBadge;