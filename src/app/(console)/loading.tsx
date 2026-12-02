export default function Loading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading</span>
      <div className="space-y-3 border-b border-line pb-6">
        <div className="h-7 w-48 animate-pulse rounded bg-panel" />
        <div className="h-4 w-80 animate-pulse rounded bg-panel" />
      </div>
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded border border-line bg-line lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="space-y-3 bg-panel p-5">
            <div className="h-4 w-24 animate-pulse rounded bg-panel" />
            <div className="h-8 w-20 animate-pulse rounded bg-panel" />
          </div>
        ))}
      </div>
      <div className="h-72 animate-pulse rounded border border-line bg-panel" />
    </div>
  );
}
