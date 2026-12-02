import { Suspense } from "react";

import FacultyCardContainer from "@/app/Components/Faculty/FacultyCardContainer";
import { FacultyDirectorySkeleton } from "@/app/Components/Skeletons";
import { getFacultyAction } from "@/actions/faculty";
import { connection } from "next/server";

async function FacultyContent() {
  await connection();

  const result = await getFacultyAction();

  if (!result.success) {
    return (
      <div className="rounded-xl border border-border p-8 text-center">
        <p className="font-medium">Unable to load faculty members.</p>

        <p className="mt-2 text-sm text-muted-foreground">
          Please try again later.
        </p>
      </div>
    );
  }

  return <FacultyCardContainer faculty={result.faculty} />;
}

export default function FacultyPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Page heading */}
        <div className="mb-10">
          <p className="mb-3 text-sm font-medium text-primary">
            University Directory
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Faculty Members
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Explore faculty profiles, academic backgrounds, and student
            feedback.
          </p>
        </div>

        {/* Faculty content */}
        <Suspense fallback={<FacultyDirectorySkeleton />}>
          <FacultyContent />
        </Suspense>
      </section>
    </main>
  );
}
