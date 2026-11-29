import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import DashboardShell from "@/components/dashboard/DashboardShell";
import Providers from "@/components/Providers";

export default async function DashboardPage() {
  const session = await requireSession();
  if (!session) {
    redirect("/login");
  }

  // Reopen on the tab the manager was last using (written client-side by
  // DashboardShell). Validated against their allowed tabs in the shell.
  const initialTab = (await cookies()).get("bh_tab")?.value;

  return (
    <Providers>
      <DashboardShell
        managerName={session.user?.name ?? "Manager"}
        isSuperAdmin={Boolean(session.user?.isSuperAdmin)}
        allowedTabs={session.user?.allowedTabs ?? []}
        initialTab={initialTab}
      />
    </Providers>
  );
}
