import LedgerHome from "@/components/ledger/LedgerHome";
import { loadEmployeeRows, loadRecentActivity } from "@/lib/publicLedger";

// The public ledger is the same for every visitor, so it's rendered on the
// server and cached for 30 seconds: the HTML arrives with the data already in
// it (no blank "Loading…" screen, no second round-trip after hydration), and
// the database is hit at most twice a minute no matter how many people open
// the page. The client then refreshes quietly in the background.
export const revalidate = 30;

export default async function Home() {
  const [employees, activity] = await Promise.all([
    loadEmployeeRows().catch(() => null),
    loadRecentActivity().catch(() => null),
  ]);

  return <LedgerHome initialEmployees={employees} initialActivity={activity} />;
}
