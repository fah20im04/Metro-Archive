import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { Loader2 } from "lucide-react";

import { getCurrentUserAction } from "@/actions/auth";

// Guest-only layer for /auth/login and /auth/register.
// A signed-in user is sent to /dashboard, which routes them by role.
// Forgot/reset password live outside this group so email links still work.
async function GuestGate({ children }: { children: ReactNode }) {
  const auth = await getCurrentUserAction();

  if (auth.success && auth.user) {
    redirect("/dashboard");
  }

  return <>{children}</>;
}

export default function GuestLayout({ children }: { children: ReactNode }) {
  return (
    // Reading the session cookie must happen inside Suspense with Cache Components.
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-muted">
          <Loader2 size={22} className="animate-spin" />
        </div>
      }
    >
      <GuestGate>{children}</GuestGate>
    </Suspense>
  );
}
