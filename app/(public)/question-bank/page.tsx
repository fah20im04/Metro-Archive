import { Suspense } from "react";

import QuestionBank from "@/app/Components/questionBank/QuestionBank";
import { PublicResourcePageSkeleton } from "@/app/Components/Skeletons";
import { getCurrentUserAction } from "@/actions/auth";

async function QuestionBankContent() {
  const auth = await getCurrentUserAction();

  return <QuestionBank isLoggedIn={auth.success} />;
}

export default function Page() {
  return (
    <Suspense fallback={<PublicResourcePageSkeleton />}>
      <QuestionBankContent />
    </Suspense>
  );
}
