// src/components/auth/AuthCard.jsx
"use client";

import { useRef, useState } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import AuthEmailForm from "@/components/auth/AuthEmailForm";
import GoogleAuthButton from "@/components/auth/GoogleAuthButton";
import {
  AUTH_MODES,
  getReturnToNotice,
} from "@/components/auth/auth-helpers";
import { cn } from "@/lib/utils";

const TABS = [
  { id: AUTH_MODES.MASUK, label: "Masuk", tabId: "tab-masuk" },
  { id: AUTH_MODES.DAFTAR, label: "Daftar", tabId: "tab-daftar" },
];

export default function AuthCard({
  returnTo = null,
  initialError = null,
  initialTab = AUTH_MODES.MASUK,
}) {
  const defaultMode =
    initialTab === AUTH_MODES.DAFTAR ? AUTH_MODES.DAFTAR : AUTH_MODES.MASUK;

  const [mode, setMode] = useState(defaultMode);
  const [globalError, setGlobalError] = useState(initialError);
  const [isBusy, setIsBusy] = useState(false);

  const tabRefs = useRef({});
  const isRegister = mode === AUTH_MODES.DAFTAR;
  const activeTabId = isRegister ? "tab-daftar" : "tab-masuk";

  function handleSwitchMode(nextMode, shouldFocusTab = false) {
    if (isBusy || nextMode === mode) return;
    setMode(nextMode);
    setGlobalError(null);
    if (shouldFocusTab) {
      tabRefs.current[nextMode]?.focus();
    }
  }

  function handleTabKeyDown(event) {
    if (isBusy) return;

    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const nextMode = isRegister ? AUTH_MODES.MASUK : AUTH_MODES.DAFTAR;
      handleSwitchMode(nextMode, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      handleSwitchMode(AUTH_MODES.MASUK, true);
    } else if (event.key === "End") {
      event.preventDefault();
      handleSwitchMode(AUTH_MODES.DAFTAR, true);
    }
  }

  return (
    <Card className="mx-auto w-full max-w-md rounded-xl border border-border-warm bg-surface py-0 shadow-none">
      <CardContent className="flex flex-col gap-5 p-5 sm:p-6">
        <div className="flex flex-col gap-2 text-center">
          <h1 className="text-xl font-semibold tracking-tight text-(--text-primary) sm:text-2xl">
            {isRegister ? "Buat Akun Baru" : "Masuk ke Akun"}
          </h1>
          <div className="rounded-lg border border-border-warm bg-storefront px-3 py-2">
            <p className="text-xs leading-relaxed font-medium text-(--text-muted)">
              {getReturnToNotice(returnTo)}
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Pilih mode autentikasi"
          className="grid grid-cols-2 gap-1 rounded-lg border border-border-warm bg-storefront p-1"
        >
          {TABS.map((tab) => {
            const isSelected = mode === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[tab.id] = el;
                }}
                id={tab.tabId}
                role="tab"
                type="button"
                disabled={isBusy}
                aria-selected={isSelected}
                aria-controls="auth-tabpanel"
                tabIndex={isSelected ? 0 : -1}
                onClick={() => handleSwitchMode(tab.id)}
                onKeyDown={handleTabKeyDown}
                className={cn(
                  "inline-flex min-h-11 items-center justify-center rounded-lg px-3 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:opacity-60",
                  isSelected
                    ? "bg-primary font-semibold text-white"
                    : "font-medium text-(--text-muted) hover:text-(--text-primary)",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {globalError && (
          <div
            role="alert"
            aria-live="assertive"
            className="flex items-start gap-2.5 rounded-lg border border-danger bg-danger-tint px-3 py-2.5 text-sm text-danger"
          >
            <AlertCircle
              className="mt-0.5 size-4 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="leading-snug font-medium">{globalError}</p>
          </div>
        )}

        <div
          id="auth-tabpanel"
          role="tabpanel"
          aria-labelledby={activeTabId}
          className="flex flex-col gap-4"
        >
          <GoogleAuthButton
            returnTo={returnTo}
            disabled={isBusy}
            onLoadingChange={setIsBusy}
            onError={setGlobalError}
            onClearError={() => setGlobalError(null)}
          />

          <div className="relative flex items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute inset-x-0 border-t border-border-warm"
            />
            <span className="relative bg-surface px-3 text-xs font-medium text-(--text-muted)">
              atau dengan email
            </span>
          </div>

          <AuthEmailForm
            mode={mode}
            returnTo={returnTo}
            disabled={isBusy}
            onLoadingChange={setIsBusy}
            onError={setGlobalError}
            onClearError={() => setGlobalError(null)}
          />
        </div>

        <p className="flex flex-wrap items-center justify-center gap-x-1 text-center text-sm text-(--text-muted)">
          <span>{isRegister ? "Sudah punya akun?" : "Belum punya akun?"}</span>
          <Button
            type="button"
            variant="link"
            disabled={isBusy}
            onClick={() =>
              handleSwitchMode(isRegister ? AUTH_MODES.MASUK : AUTH_MODES.DAFTAR)
            }
            className="h-auto min-h-11 px-2 text-sm font-medium text-primary hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            {isRegister ? "Masuk di sini" : "Daftar di sini"}
          </Button>
        </p>
      </CardContent>
    </Card>
  );
}