import { Suspense } from "react";
import { redirect } from "next/navigation";

import Settings from "@/app/Components/Dashboard/settings/Settings";
import { SettingsPageSkeleton } from "@/app/Components/Skeletons";
import { getCurrentUserAction } from "@/actions/auth";

// Checks the user's role on the server, then hands the user to the UI
async function SettingsContent() {
    const auth = await getCurrentUserAction();

    if (!auth.success || !auth.user) {
        redirect("/auth/login");
    }

    const user = auth.user;

    // Settings is shared by every dashboard role
    if (
        user.role !== "student" &&
        user.role !== "faculty" &&
        user.role !== "admin"
    ) {
        redirect("/auth/login");
    }

    return <Settings user={user} />;
}

export default function Page() {
    return (
        <Suspense fallback={<SettingsPageSkeleton />}>
            <SettingsContent />
        </Suspense>
    );
}