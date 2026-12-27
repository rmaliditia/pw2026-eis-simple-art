"use client";

import { CheckCircle2, Circle } from "lucide-react";
import {
  isPasswordLengthValid,
  MIN_PASSWORD_LENGTH,
} from "@/components/auth/auth-helpers";
import { cn } from "@/lib/utils";

export default function PasswordRuleHint({
  id = "password-rule-hint",
  password = "",
  className,
}) {
  const isFulfilled = isPasswordLengthValid(password);
  const Icon = isFulfilled ? CheckCircle2 : Circle;

  return (
    <div
      id={id}
      aria-live="polite"
      className={cn(
        "flex items-center gap-2 pt-1 text-xs leading-snug transition-colors duration-150",
        isFulfilled
          ? "font-medium text-secondary"
          : "font-normal text-(--text-muted)]",
        className,
      )}
    >
      <Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span>
        {isFulfilled
          ? `Minimal ${MIN_PASSWORD_LENGTH} karakter terpenuhi.`
          : `Minimal ${MIN_PASSWORD_LENGTH} karakter agar akunmu tetap aman.`}
      </span>
    </div>
  );
}
