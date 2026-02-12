export default function SuperLoading() {
  return (
    <div className="flex-1 p-4 md:p-6 animate-pulse space-y-6">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="h-8 w-48 bg-black/5 dark:bg-white/5 rounded-xl" />
        <div className="h-10 w-32 bg-black/5 dark:bg-white/5 rounded-xl" />
      </div>

      {/* Stat cards skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="glass-card rounded-2xl p-6 space-y-3">
            <div className="h-4 w-20 bg-black/5 dark:bg-white/5 rounded" />
            <div className="h-8 w-28 bg-black/5 dark:bg-white/5 rounded" />
          </div>
        ))}
      </div>

      {/* Table skeleton */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="h-4 w-full bg-black/5 dark:bg-white/5 rounded" />
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-12 w-full bg-black/5 dark:bg-white/5 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
