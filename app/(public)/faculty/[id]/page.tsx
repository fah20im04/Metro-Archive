import { Suspense } from "react";
import FacultyDetailsContent from "./FacultyDetailsContent";
import { FacultyDetailsSkeleton } from "@/app/Components/Skeletons";

export default function FacultyDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<FacultyDetailsSkeleton />}>
      <FacultyDetailsContent params={params} />
    </Suspense>
  );
}
