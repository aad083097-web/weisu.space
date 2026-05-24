export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <div className="velvet-spinner" />
      <p className="text-cream-50/45 text-xs mt-6 tracking-[0.3em] uppercase font-serif italic">
        Loading
      </p>
    </div>
  );
}
