import { Suspense } from "react";

import Archives from "@/app/Components/Dashboard/archives/Archives";
import { StudentListingPageSkeleton } from "@/app/Components/Skeletons";
import { getMyResourcesAction } from "@/actions/resource";

async function ArchivesContent() {
  const result = await getMyResourcesAction();

  return <Archives resources={result.resources ?? []} />;
}

export default function Page() {
  return (
    <Suspense fallback={<StudentListingPageSkeleton page="archives" />}>
      <ArchivesContent />
    </Suspense>
  );
}
