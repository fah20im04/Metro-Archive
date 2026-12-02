import { Suspense } from "react";

import Archive from "@/app/Components/archive/Archive";
import { PublicResourcePageSkeleton } from "@/app/Components/Skeletons";
import { getResourcesAction } from "@/actions/resource";
import { getCurrentUserAction } from "@/actions/auth";
import { connection } from "next/server";

async function ArchiveContent() {
  await connection();

  const [resourceResult, auth] = await Promise.all([
    getResourcesAction(),
    getCurrentUserAction(),
  ]);

  return (
    <Archive
      resources={resourceResult.resources ?? []}
      isLoggedIn={auth.success}
    />
  );
}

export default function Page() {
  return (
    <Suspense fallback={<PublicResourcePageSkeleton />}>
      <ArchiveContent />
    </Suspense>
  );
}
