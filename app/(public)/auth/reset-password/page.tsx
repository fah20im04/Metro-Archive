import ResetPasswordContent from "@/app/Components/auth/ResetPasswordContent";
import React, { Suspense } from "react";

export default function ResetPasswordPage() {
  return (
    <div>
      <Suspense>
        <ResetPasswordContent />
      </Suspense>
    </div>
  );
}
