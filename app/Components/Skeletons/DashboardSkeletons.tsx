import type { TabType } from "@/app/Components/Dashboard/admin/archive-management/types";

export function DashboardShellSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="min-h-screen animate-pulse bg-background text-foreground"
    >
      <aside className="fixed inset-y-0 left-0 hidden w-65 border-r border-border bg-surface p-6 lg:block">
        <div className="mb-10 h-9 w-36 rounded-lg bg-surface-secondary" />
        <div className="space-y-3">
          {Array.from({ length: 7 }).map((_, index) => (
            <div
              key={index}
              className="h-11 rounded-lg bg-surface-secondary"
            />
          ))}
        </div>
      </aside>

      <div className="lg:pl-65">
        <header className="h-16 border-b border-border bg-surface px-6 py-4">
          <div className="ml-auto h-8 w-40 rounded-lg bg-surface-secondary" />
        </header>

        <main className="mx-auto w-full max-w-[1600px] space-y-8 p-4 sm:p-6 lg:p-8">
          <div className="space-y-3">
            <div className="h-4 w-36 rounded bg-surface-secondary" />
            <div className="h-8 w-64 rounded bg-surface-secondary" />
            <div className="h-4 w-80 max-w-full rounded bg-surface-secondary" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-32 rounded-xl border border-border bg-surface-secondary"
              />
            ))}
          </div>

          <div className="h-64 rounded-xl border border-border bg-surface-secondary" />
        </main>
      </div>
    </div>
  );
}

export function StudentDashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading student dashboard"
      className="animate-pulse space-y-8 pb-8"
    >
      <section className="space-y-4 rounded-2xl bg-primary p-6 sm:p-8">
        <div className="h-6 w-40 rounded-full bg-white/20" />
        <div className="h-9 w-72 max-w-full rounded bg-white/20" />
        <div className="h-4 w-full max-w-lg rounded bg-white/20" />
        <div className="flex gap-3 pt-2">
          <div className="h-11 w-36 rounded-xl bg-white/20" />
          <div className="h-11 w-36 rounded-xl bg-white/20" />
        </div>
      </section>

      <section className="space-y-4">
        <div className="space-y-2">
          <div className="h-6 w-40 rounded bg-surface-secondary" />
          <div className="h-4 w-64 rounded bg-surface-secondary" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-40 rounded-2xl border border-border bg-surface-secondary"
            />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="space-y-2">
          <div className="h-6 w-32 rounded bg-surface-secondary" />
          <div className="h-4 w-56 rounded bg-surface-secondary" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-24 rounded-2xl border border-border bg-surface-secondary"
            />
          ))}
        </div>
      </section>

      <div className="h-36 rounded-2xl border border-border bg-surface-secondary" />
    </div>
  );
}

export function StudentListingPageSkeleton({
  page,
}: {
  page: "archives" | "questionBank";
}) {
  const cardHeight = page === "archives" ? "h-56" : "h-52";

  return (
    <div className="animate-pulse space-y-8">
      <div className="space-y-3">
        <div className="h-4 w-32 rounded bg-surface-secondary" />
        <div className="h-8 w-64 rounded bg-surface-secondary" />
        <div className="h-4 w-80 max-w-full rounded bg-surface-secondary" />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className={`${cardHeight} rounded-xl border border-border bg-surface-secondary`}
          />
        ))}
      </div>
    </div>
  );
}

export function SettingsPageSkeleton() {
  return (
    <div className="animate-pulse space-y-8">
      <div className="space-y-3">
        <div className="h-4 w-24 rounded bg-surface-secondary" />
        <div className="h-8 w-48 rounded bg-surface-secondary" />
        <div className="h-4 w-72 max-w-full rounded bg-surface-secondary" />
      </div>

      <div className="h-48 rounded-xl border border-border bg-surface-secondary" />
      <div className="h-40 rounded-xl border border-border bg-surface-secondary" />
      <div className="h-72 rounded-xl border border-border bg-surface-secondary" />
    </div>
  );
}

export function AdminArchiveTableSkeleton({
  activeTab,
}: {
  activeTab: TabType;
}) {
  const columnCount = activeTab === "resources" ? 7 : 8;

  return (
    <div
      role="status"
      aria-label="Loading records"
      className="min-h-64 overflow-x-auto p-4"
    >
      <div
        className={`grid animate-pulse ${
          activeTab === "resources"
            ? "min-w-[850px] grid-cols-7"
            : "min-w-[950px] grid-cols-8"
        }`}
      >
        <div className="contents">
          {Array.from({ length: columnCount }).map((_, index) => (
            <div key={index} className="border-b border-border p-3">
              <div className="h-3 rounded bg-surface-secondary" />
            </div>
          ))}
        </div>
        {Array.from({ length: 6 }).map((_, rowIndex) => (
          <div className="contents" key={rowIndex}>
            {Array.from({ length: columnCount }).map((_, cellIndex) => (
              <div key={cellIndex} className="border-b border-border p-3">
                <div className="h-4 rounded bg-surface-secondary" />
              </div>
            ))}
          </div>
        ))}
      </div>
      <span className="sr-only">Loading records...</span>
    </div>
  );
}
