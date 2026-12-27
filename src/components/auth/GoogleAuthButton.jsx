"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { mapAuthError, sanitizeReturnTo } from "@/components/auth/auth-helpers";
import { signIn } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

function GoogleLogoIcon() {
  return (
    <svg className="size-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export default function GoogleAuthButton({
  returnTo = null,
  disabled = false,
  onLoadingChange,
  onError,
  onClearError,
  className,
}) {
  const [isLoading, setIsLoading] = useState(false);

  async function handleGoogleSignIn() {
    if (disabled || isLoading) return;

    onClearError?.();
    setIsLoading(true);
    onLoadingChange?.(true);

    try {
      const safeReturnTo = sanitizeReturnTo(returnTo);
      const result = await signIn.social({
        provider: "google",
        callbackURL: safeReturnTo || "/masuk",
        errorCallbackURL: "/masuk",
      });

      if (result?.error) {
        onError?.(mapAuthError(result.error, "google"));
        setIsLoading(false);
        onLoadingChange?.(false);
        return;
      }
    } catch (error) {
      onError?.(mapAuthError(error, "google"));
      setIsLoading(false);
      onLoadingChange?.(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      onClick={handleGoogleSignIn}
      className={cn(
        "h-12 min-h-11 w-full rounded-lg border border-border-control bg-surface px-4 text-sm font-medium text-(--text-primary) shadow-none transition-colors duration-150 hover:bg-storefront hover:text-(--text-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
    >
      {isLoading ? (
        <Loader2
          className="size-5 shrink-0 animate-spin text-primary"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      ) : (
        <GoogleLogoIcon />
      )}
      <span>
        {isLoading ? "Menghubungkan ke Google..." : "Masuk dengan Google"}
      </span>
    </Button>
  );
}
