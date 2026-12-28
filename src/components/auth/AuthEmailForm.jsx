// src/components/auth/AuthEmailForm.jsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PasswordRuleHint from "@/components/auth/PasswordRuleHint";
import {
  AUTH_MODES,
  mapAuthError,
  resolvePostAuthUrl,
  validateAuthForm,
} from "@/components/auth/auth-helpers";
import { signIn, signUp } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const INPUT_BASE_CLASS =
  "min-h-11 w-full rounded-lg border border-border-control bg-surface px-3 py-2 text-sm text-(--text-primary) shadow-none placeholder:text-(--text-muted) focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring focus-visible:ring-0 disabled:cursor-not-allowed disabled:opacity-60";

const INPUT_ERROR_CLASS = "border-danger focus-visible:border-danger";

export default function AuthEmailForm({
  mode = AUTH_MODES.MASUK,
  returnTo = null,
  disabled = false,
  onLoadingChange,
  onError,
  onClearError,
}) {
  const router = useRouter();
  const isRegister = mode === AUTH_MODES.DAFTAR;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrorState, setFieldErrorState] = useState({
    mode,
    errors: {},
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fieldErrors =
    fieldErrorState.mode === mode ? fieldErrorState.errors : {};

  const isFormDisabled = disabled || isSubmitting;

  const passwordDescribedBy = [
    isRegister ? "password-rule-hint" : null,
    fieldErrors.password ? "password-error" : null,
  ]
    .filter(Boolean)
    .join(" ");

  function clearFieldError(field) {
    if (!fieldErrors[field]) return;
    setFieldErrorState((prev) => {
      const currentErrors = prev.mode === mode ? prev.errors : {};
      const next = { ...currentErrors };
      delete next[field];
      return { mode, errors: next };
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isFormDisabled) return;

    onClearError?.();

    const validation = validateAuthForm({ mode, name, email, password });
    if (!validation.isValid) {
      setFieldErrorState({ mode, errors: validation.errors });
      return;
    }

    setFieldErrorState({ mode, errors: {} });
    setIsSubmitting(true);
    onLoadingChange?.(true);

    const normalizedEmail = email.trim().toLowerCase();

    try {
      const result = isRegister
        ? await signUp.email({
            name: name.trim(),
            email: normalizedEmail,
            password,
          })
        : await signIn.email({
            email: normalizedEmail,
            password,
          });

      if (result?.error) {
        onError?.(mapAuthError(result.error, mode));
        setIsSubmitting(false);
        onLoadingChange?.(false);
        return;
      }

      const targetUrl = resolvePostAuthUrl(returnTo, result?.data?.user?.role);
      router.replace(targetUrl);
      router.refresh();
    } catch (error) {
      onError?.(mapAuthError(error, mode));
      setIsSubmitting(false);
      onLoadingChange?.(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
      {isRegister && (
        <div className="flex flex-col gap-1.5">
          <Label
            htmlFor="input-name"
            className="text-sm font-medium text-(--text-primary)"
          >
            Nama Lengkap
          </Label>
          <Input
            id="input-name"
            name="name"
            type="text"
            value={name}
            disabled={isFormDisabled}
            autoComplete="name"
            placeholder="Contoh: Siti Rahma"
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "name-error" : undefined}
            onChange={(e) => {
              setName(e.target.value);
              clearFieldError("name");
            }}
            className={cn(
              INPUT_BASE_CLASS,
              fieldErrors.name && INPUT_ERROR_CLASS,
            )}
          />
          {fieldErrors.name && (
            <p id="name-error" className="text-xs font-medium text-danger">
              {fieldErrors.name}
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <Label
          htmlFor="input-email"
          className="text-sm font-medium text-(--text-primary)"
        >
          Email
        </Label>
        <Input
          id="input-email"
          name="email"
          type="email"
          inputMode="email"
          value={email}
          disabled={isFormDisabled}
          autoComplete="email"
          placeholder="nama@email.com"
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? "email-error" : undefined}
          onChange={(e) => {
            setEmail(e.target.value);
            clearFieldError("email");
          }}
          className={cn(
            INPUT_BASE_CLASS,
            fieldErrors.email && INPUT_ERROR_CLASS,
          )}
        />
        {fieldErrors.email && (
          <p id="email-error" className="text-xs font-medium text-danger">
            {fieldErrors.email}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label
          htmlFor="input-password"
          className="text-sm font-medium text-(--text-primary)"
        >
          Kata Sandi
        </Label>
        <div className="relative flex items-center">
          <Input
            id="input-password"
            name="password"
            type={showPassword ? "text" : "password"}
            value={password}
            disabled={isFormDisabled}
            autoComplete={isRegister ? "new-password" : "current-password"}
            placeholder={
              isRegister ? "Minimal 8 karakter" : "Masukkan kata sandi"
            }
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={passwordDescribedBy || undefined}
            onChange={(e) => {
              setPassword(e.target.value);
              clearFieldError("password");
            }}
            className={cn(
              INPUT_BASE_CLASS,
              "pr-12",
              fieldErrors.password && INPUT_ERROR_CLASS,
            )}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={isFormDisabled}
            aria-label={
              showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
            }
            aria-pressed={showPassword}
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-0 min-h-11 min-w-11 rounded-lg text-(--text-muted) hover:bg-transparent hover:text-(--text-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            {showPassword ? (
              <EyeOff className="size-5" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Eye className="size-5" strokeWidth={1.75} aria-hidden="true" />
            )}
          </Button>
        </div>

        {isRegister && (
          <PasswordRuleHint id="password-rule-hint" password={password} />
        )}

        {fieldErrors.password && (
          <p id="password-error" className="text-xs font-medium text-danger">
            {fieldErrors.password}
          </p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isFormDisabled}
        aria-busy={isSubmitting}
        className="mt-1 h-12 min-h-11 w-full rounded-lg bg-primary px-4 text-base font-medium text-white shadow-none transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting && (
          <Loader2
            className="size-5 shrink-0 animate-spin"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        )}
        <span>
          {isSubmitting
            ? isRegister
              ? "Membuat akun..."
              : "Sedang masuk..."
            : isRegister
              ? "Buat Akun"
              : "Masuk"}
        </span>
      </Button>
    </form>
  );
}