export function RoutePending({ label = "Loading page" }: { label?: string }) {
  return (
    <main
      className="mx-auto flex min-h-[65svh] max-w-6xl items-center px-5 py-20 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label={label}
    >
      <div className="w-full max-w-4xl">
        <div className="h-4 w-28 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-12 w-3/4 animate-pulse rounded bg-muted" />
        <div className="mt-4 h-6 w-full max-w-2xl animate-pulse rounded bg-muted" />
        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          <div className="h-64 animate-pulse rounded-3xl bg-muted" />
          <div className="h-64 animate-pulse rounded-3xl bg-muted" />
        </div>
      </div>
    </main>
  );
}
