"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  LockKeyhole,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
} from "lucide-react";

import { resetPasswordAction } from "@/actions/auth";

const initialState = {
  success: false,
  message: "",
  errors: {} as Record<string, string[] | undefined>,
};

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const email = searchParams.get("email") || "";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [state, formAction, pending] = useActionState(
    resetPasswordAction,
    initialState,
  );

  useEffect(() => {
    if (state.success) {
      router.replace("/auth/login?passwordReset=success");
    }
  }, [state.success, router]);

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12 bg-background">
      <div className="w-full max-w-md">
        <Link
          href="/auth/login"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition mb-8"
        >
          <ArrowLeft size={16} />
          Back to login
        </Link>

        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
          <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-6">
            <LockKeyhole size={23} />
          </div>

          <div className="mb-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-2">
              CampusVault Security
            </p>

            <h1 className="text-2xl font-bold tracking-tight">
              Set new password
            </h1>

            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              Create a strong new password for your university account.
            </p>
          </div>

          <form action={formAction} className="space-y-5">
            <input type="hidden" name="email" value={email} />

            {/* New password */}
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">
                New password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  maxLength={72}
                  placeholder="Enter new password"
                  className="w-full h-11 pl-10 pr-11 rounded-lg border border-input bg-background text-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              {state.errors?.password?.[0] && (
                <p className="text-xs text-destructive">
                  {state.errors.password[0]}
                </p>
              )}
            </div>

            {/* Confirm password */}
            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium">
                Confirm new password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />

                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  minLength={8}
                  maxLength={72}
                  placeholder="Confirm new password"
                  className="w-full h-11 pl-10 pr-11 rounded-lg border border-input bg-background text-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>

              {state.errors?.confirmPassword?.[0] && (
                <p className="text-xs text-destructive">
                  {state.errors.confirmPassword[0]}
                </p>
              )}
            </div>

            {state.message && (
              <p className="text-sm text-destructive">{state.message}</p>
            )}

            <button
              type="submit"
              disabled={pending || !email}
              className="w-full h-11 rounded-lg bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 transition"
            >
              {pending ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Updating password...
                </>
              ) : (
                <>
                  <CheckCircle2 size={17} />
                  Reset password
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          CampusVault · University Archive
        </p>
      </div>
    </main>
  );
}
