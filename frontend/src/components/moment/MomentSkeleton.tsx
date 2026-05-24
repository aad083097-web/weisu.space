export function MomentSkeleton() {
  return (
    <div className="velvet-card p-5 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-3 w-32 rounded bg-cream-50/10" />
        <div className="h-3 w-16 rounded-full bg-cream-50/10" />
      </div>
      <div className="space-y-2 mb-4">
        <div className="h-4 rounded bg-cream-50/8 w-full" />
        <div className="h-4 rounded bg-cream-50/8 w-5/6" />
        <div className="h-4 rounded bg-cream-50/6 w-2/3" />
      </div>
      <div className="grid grid-cols-3 gap-1.5 mb-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="aspect-square rounded-xl bg-cream-50/6" />
        ))}
      </div>
      <div className="h-3 w-1/3 rounded bg-cream-50/8" />
    </div>
  );
}
