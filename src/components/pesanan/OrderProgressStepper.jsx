import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const PROGRESS_STAGES = [
  { key: "DIBAYAR", label: "Dibayar" },
  { key: "DIKEMAS", label: "Dikemas / Dikerjakan" },
  { key: "DIKIRIM", label: "Dikirim" },
  { key: "SELESAI", label: "Selesai" },
];

const STATUS_STAGE_MAP = {
  LUNAS: { completedCount: 1, activeIndex: 1, trackPercent: 33.33 },
  DIKEMAS: { completedCount: 1, activeIndex: 1, trackPercent: 33.33 },
  DIKIRIM: { completedCount: 2, activeIndex: 2, trackPercent: 66.67 },
  SELESAI: { completedCount: 4, activeIndex: -1, trackPercent: 100 },
};

export default function OrderProgressStepper({ status }) {
  const stageState = STATUS_STAGE_MAP[status];
  if (!stageState) return null;

  const { completedCount, activeIndex, trackPercent } = stageState;

  return (
    <div
      aria-label="Progres pengerjaan dan pengiriman pesanan"
      className="pt-1"
    >
      <div className="relative grid grid-cols-4 items-start gap-1 text-center">
        <div
          aria-hidden="true"
          className="absolute top-3.5 right-[12.5%] left-[12.5%] h-0.5 bg-border-warm"
        >
          <div
            className="h-full bg-secondary transition-all duration-300"
            style={{ width: `${trackPercent}%` }}
          />
        </div>

        {PROGRESS_STAGES.map((stage, index) => {
          const isCompleted = index < completedCount;
          const isActive = index === activeIndex;

          return (
            <div
              key={stage.key}
              className="relative flex flex-col items-center gap-1.5"
            >
              <span
                className={cn(
                  "inline-flex size-7 items-center justify-center rounded-full text-xs transition-colors",
                  isCompleted && "bg-secondary text-secondary-foreground",
                  isActive && "border-2 border-primary bg-surface text-primary",
                  !isCompleted &&
                    !isActive &&
                    "border border-border-control bg-surface text-muted-foreground",
                )}
              >
                {isCompleted ? (
                  <Check
                    className="size-3.5"
                    strokeWidth={2.25}
                    aria-hidden="true"
                  />
                ) : isActive ? (
                  <span
                    aria-hidden="true"
                    className="size-2.5 rounded-full bg-primary"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full bg-border-control"
                  />
                )}
              </span>

              <span
                className={cn(
                  "text-[11px] leading-tight sm:text-xs",
                  isCompleted && "font-medium text-secondary",
                  isActive && "font-semibold text-primary",
                  !isCompleted &&
                    !isActive &&
                    "font-normal text-muted-foreground",
                )}
              >
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
