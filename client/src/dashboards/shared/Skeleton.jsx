// Lightweight loading skeletons — replace spinners with content-shaped placeholders
export function SkeletonRow({ cols = 4 }) {
  return (
    <div className="flex items-center gap-4 px-4 py-4 border-b border-navy-100 animate-pulse">
      {Array.from({ length: cols }).map((_, i) => (
        <div key={i} className="h-3 bg-navy-100 rounded flex-1" />
      ))}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl2 shadow-card p-5 animate-pulse space-y-3">
      <div className="h-3 w-1/2 bg-navy-100 rounded" />
      <div className="h-6 w-1/3 bg-navy-100 rounded" />
    </div>
  );
}

export function SkeletonGridCard() {
  return (
    <div className="bg-white rounded-xl2 shadow-card overflow-hidden animate-pulse">
      <div className="h-36 bg-navy-100" />
      <div className="p-4 space-y-2">
        <div className="h-3 w-2/3 bg-navy-100 rounded" />
        <div className="h-3 w-1/2 bg-navy-100 rounded" />
      </div>
    </div>
  );
}
