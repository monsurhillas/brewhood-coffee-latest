// Shown while a tab's code is still downloading (tabs are split into their
// own chunks) — shaped like a typical entry form beside a list, so the page
// doesn't jump when the real content arrives.
export default function TabSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" aria-busy="true" aria-label="Loading">
      <div className="space-y-3 rounded-2xl border border-[var(--border)] p-5">
        <div className="bh-skeleton h-5 w-28" />
        <div className="bh-skeleton h-10 w-full" />
        <div className="bh-skeleton h-10 w-full" />
        <div className="grid grid-cols-2 gap-3">
          <div className="bh-skeleton h-10" />
          <div className="bh-skeleton h-10" />
        </div>
        <div className="bh-skeleton mt-2 h-11 w-full" />
      </div>
      <div className="space-y-2.5 rounded-2xl border border-[var(--border)] p-5">
        <div className="bh-skeleton h-5 w-36" />
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bh-skeleton h-9 w-full" style={{ opacity: 1 - i * 0.12 }} />
        ))}
      </div>
    </div>
  );
}
