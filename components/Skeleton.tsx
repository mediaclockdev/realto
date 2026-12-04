// Grey pulsing placeholders shown while panel data loads.

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-lg bg-gray-200 ${className}`} />;
}

// Placeholder rows for a table body.
export function SkeletonRows({ cols, rows = 5 }: { cols: number; rows?: number }) {
  return Array.from({ length: rows }, (_, r) => (
    <tr key={r} className="border-b border-gray-100">
      {Array.from({ length: cols }, (_, c) => (
        <td key={c} className="px-3 py-3">
          <Skeleton className="h-4 w-full" />
        </td>
      ))}
    </tr>
  ));
}

// Whole-page placeholder: title, stat cards, content block.
export function PanelSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-11 w-48" />
      <Skeleton className="h-4 w-72" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-80 rounded-2xl" />
    </div>
  );
}
