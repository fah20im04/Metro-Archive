export function ResourceCardGridSkeleton({
  type,
}: {
  type: "bookmarks" | "contributions";
}) {
  const label =
    type === "bookmarks" ? "Loading bookmarks..." : "Loading contributions...";

  return (
    <div
      role="status"
      aria-label={label.replace("...", "")}
      className="grid animate-pulse gap-4 lg:grid-cols-2"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="h-56 rounded-xl border border-border bg-surface-secondary"
        />
      ))}
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function FacultyReviewsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading reviews"
      className="animate-pulse space-y-4"
    >
      {Array.from({ length: 2 }).map((_, index) => (
        <article
          key={index}
          className="rounded-xl border border-border bg-surface p-5"
        >
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-full bg-surface-secondary" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-32 rounded bg-surface-secondary" />
              <div className="h-3 w-24 rounded bg-surface-secondary" />
            </div>
            <div className="h-3 w-20 rounded bg-surface-secondary" />
          </div>
          <div className="mt-5 space-y-2">
            <div className="h-4 w-48 rounded bg-surface-secondary" />
            <div className="h-3 w-full rounded bg-surface-secondary" />
            <div className="h-3 w-4/5 rounded bg-surface-secondary" />
          </div>
        </article>
      ))}
      <span className="sr-only">Loading reviews...</span>
    </div>
  );
}
