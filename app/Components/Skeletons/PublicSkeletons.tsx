export function PublicResourcePageSkeleton() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl animate-pulse px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-10 h-24 rounded-xl bg-surface-secondary" />

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-28 rounded-xl bg-surface-secondary" />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-64 rounded-xl border border-border bg-surface-secondary"
            />
          ))}
        </div>
      </div>
    </main>
  );
}

export function FacultyDirectorySkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="h-48 animate-pulse rounded-xl border border-border bg-card"
        />
      ))}
    </div>
  );
}

export function FacultyDetailsSkeleton() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl animate-pulse px-4 py-10 sm:px-6">
        <div className="h-5 w-32 rounded bg-muted" />

        <div className="mt-8 rounded-xl border border-border bg-card p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="h-28 w-28 rounded-full bg-muted" />

            <div className="flex-1 space-y-3">
              <div className="h-7 w-56 rounded bg-muted" />
              <div className="h-4 w-40 rounded bg-muted" />
              <div className="h-4 w-64 rounded bg-muted" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export function TopFacultiesSkeleton() {
  return (
    <section
      role="status"
      aria-label="Loading top faculty"
      className="bg-background px-5 py-24 sm:px-8"
    >
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-4">
          <div className="h-7 w-36 rounded-full bg-surface-secondary" />
          <div className="h-10 w-72 max-w-full rounded bg-surface-secondary" />
          <div className="h-5 w-full max-w-lg rounded bg-surface-secondary" />
        </div>
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-80 rounded-3xl border border-border bg-surface-secondary"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export function TopContributorsSkeleton() {
  return (
    <section
      role="status"
      aria-label="Loading top contributors"
      className="bg-background px-5 py-24 sm:px-8"
    >
      <div className="mx-auto max-w-3xl animate-pulse">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-4">
          <div className="h-7 w-40 rounded-full bg-surface-secondary" />
          <div className="h-10 w-72 max-w-full rounded bg-surface-secondary" />
          <div className="h-5 w-full max-w-lg rounded bg-surface-secondary" />
        </div>
        <div className="mt-14 space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-24 rounded-2xl border border-border bg-surface-secondary"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export function PublicQuestionBankCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="card h-64 animate-pulse rounded-xl" />
      ))}
    </div>
  );
}
