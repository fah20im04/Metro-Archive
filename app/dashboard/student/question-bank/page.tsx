import { Suspense } from "react";

import QuestionBank from "@/app/Components/Dashboard/questionBank/QuestionBank";
import { StudentListingPageSkeleton } from "@/app/Components/Skeletons";
import { getMyQuestionPapersAction } from "@/actions/questionPaper";

async function QuestionBankContent() {
  const result = await getMyQuestionPapersAction();

  return <QuestionBank questions={result.papers ?? []} />;
}

export default function Page() {
  return (
    <Suspense fallback={<StudentListingPageSkeleton page="questionBank" />}>
      <QuestionBankContent />
    </Suspense>
  );
}
