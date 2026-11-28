import ForgotPasswordContent from "@/app/Components/auth/ForgetPasswordContent";
import React, { Suspense } from "react";

export default function ForgotPasswordPage() {
  return (
    <div>
      <Suspense>
        <ForgotPasswordContent />
      </Suspense>
    </div>
  );
}
