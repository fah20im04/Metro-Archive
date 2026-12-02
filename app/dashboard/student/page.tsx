import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUserAction } from "@/actions/auth";
import StudentDashboard from "@/app/Components/Dashboard/StudentDashboard";
import { StudentDashboardSkeleton } from "@/app/Components/Skeletons";

export default function StudentDashboardPage() {
  return (
    <Suspense fallback={<StudentDashboardSkeleton />}>
      <StudentDashboardContent />
    </Suspense>
  );
}

async function StudentDashboardContent() {
  const auth = await getCurrentUserAction();

  if (!auth.success || !auth.user) {
    redirect("/auth/login");
  }

  if (auth.user.role !== "student") {
    redirect("/dashboard");
  }

  return <StudentDashboard name={auth.user.name} />;
}
