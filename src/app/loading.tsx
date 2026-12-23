export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6"
    >
      <div className="h-10 w-64 animate-pulse rounded-control bg-muted" />
      <div className="mt-4 h-5 w-96 max-w-full animate-pulse rounded-control bg-muted" />
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <div className="h-64 animate-pulse rounded-panel bg-muted" />
        <div className="h-64 animate-pulse rounded-panel bg-muted" />
        <div className="h-64 animate-pulse rounded-panel bg-muted" />
      </div>
      <span className="sr-only">Loading WeCare page...</span>
    </div>
  );
}
