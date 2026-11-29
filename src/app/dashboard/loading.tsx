import TabSkeleton from "@/components/dashboard/TabSkeleton";

// Streams in instantly while the server confirms the session, so opening
// the dashboard shows the page frame straight away instead of a blank screen.
export default function Loading() {
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 shrink-0 flex-col gap-3 border-r border-[var(--border)] bg-[var(--card)] p-4 md:flex">
        <div className="flex items-center gap-3">
          <div className="bh-skeleton h-10 w-10 !rounded-xl" />
          <div className="bh-skeleton h-4 w-28" />
        </div>
        <div className="mt-4 space-y-2">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="bh-skeleton h-9 w-full" />
          ))}
        </div>
      </aside>
      <main className="flex-1 space-y-5 px-4 py-6 md:px-8">
        <div className="grid grid-cols-3 gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bh-skeleton h-20" />
          ))}
        </div>
        <TabSkeleton />
      </main>
    </div>
  );
}
