"use client";

import { useState, useActionState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  ShieldCheck,
  KeyRound,
  Loader2,
  CheckCircle2,
} from "lucide-react";

import { forgotPasswordAction, verifyResetCodeAction } from "@/actions/auth";

type ActionState = {
  success: boolean;
  message: string;
  errors?: Record<string, string[] | undefined>;
};

const initialState: ActionState = {
  success: false,
  message: "",
};

export default function ForgotPasswordContent() {
  const router = useRouter();

  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");

  const [emailState, emailAction, emailPending] = useActionState(
    forgotPasswordAction,
    initialState,
  );

  const [codeState, codeAction, codePending] = useActionState(
    verifyResetCodeAction,
    initialState,
  );

  useEffect(() => {
    if (emailState.success && step === "email") {
      setStep("code");
    }
  }, [emailState.success, step]);

  useEffect(() => {
    if (codeState.success && step === "code") {
      router.replace(`/auth/reset-password?email=${encodeURIComponent(email)}`);
    }
  }, [codeState.success, step, email, router]);

  function handleEmailSubmit(formData: FormData) {
    const submittedEmail = String(formData.get("email") || "")
      .trim()
      .toLowerCase();

    setEmail(submittedEmail);
    emailAction(formData);
  }

  function handleCodeSubmit(formData: FormData) {
    formData.set("email", email);
    codeAction(formData);
  }

  // Move to OTP stage after requesting the code.
  if (emailState.success && step === "email") {
    setStep("code");
  }

  // Move to password reset page after successful verification.
  if (codeState.success && step === "code") {
    router.replace(`/auth/reset-password?email=${encodeURIComponent(email)}`);
    router.refresh();
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12 bg-background">
      <div className="w-full max-w-md">
        {/* Back to login */}
        <Link
          href="/auth/login"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition mb-8"
        >
          <ArrowLeft size={16} />
          Back to login
        </Link>

        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
          {/* Icon */}
          <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-6">
            {step === "email" ? <Mail size={23} /> : <ShieldCheck size={23} />}
          </div>

          <div className="mb-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-2">
              CampusVault Security
            </p>

            <h1 className="text-2xl font-bold tracking-tight">
              {step === "email" ? "Forgot your password?" : "Verify your email"}
            </h1>

            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              {step === "email"
                ? "Enter the email address associated with your university account. We'll send you a verification code."
                : `We've processed your request for ${email}. Enter the 6-digit verification code sent to your email.`}
            </p>
          </div>

          {/* EMAIL STEP */}
          {step === "email" && (
            <form action={handleEmailSubmit} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="w-full h-11 pl-10 pr-3 rounded-lg border border-input bg-background text-sm outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
                  />
                </div>

                {emailState.errors?.email?.[0] && (
                  <p className="text-xs text-destructive">
                    {emailState.errors.email[0]}
                  </p>
                )}
              </div>

              {emailState.message && (
                <p
                  className={`text-sm ${
                    emailState.success ? "text-emerald-600" : "text-destructive"
                  }`}
                >
                  {emailState.message}
                </p>
              )}

              <button
                type="submit"
                disabled={emailPending}
                className="w-full h-11 rounded-lg bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 transition"
              >
                {emailPending ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Sending code...
                  </>
                ) : (
                  <>
                    Send verification code
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>
          )}

          {/* OTP STEP */}
          {step === "code" && (
            <form action={handleCodeSubmit} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="code" className="text-sm font-medium">
                  Verification code
                </label>

                <div className="relative">
                  <KeyRound
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />

                  <input
                    id="code"
                    name="code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    value={code}
                    onChange={(e) =>
                      setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="000000"
                    className="w-full h-12 pl-10 pr-3 rounded-lg border border-input bg-background text-lg font-semibold tracking-[0.4em] outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
                  />
                </div>

                {codeState.errors?.code?.[0] && (
                  <p className="text-xs text-destructive">
                    {codeState.errors.code[0]}
                  </p>
                )}
              </div>

              {codeState.message && (
                <p
                  className={`text-sm ${
                    codeState.success ? "text-emerald-600" : "text-destructive"
                  }`}
                >
                  {codeState.message}
                </p>
              )}

              <button
                type="submit"
                disabled={codePending || code.length !== 6}
                className="w-full h-11 rounded-lg bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 transition"
              >
                {codePending ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    Verify code
                    <CheckCircle2 size={17} />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setCode("");
                }}
                className="w-full text-sm text-muted-foreground hover:text-primary transition"
              >
                Change email address
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          CampusVault · University Archive
        </p>
      </div>
    </main>
  );
}
