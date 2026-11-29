import { NextResponse } from "next/server";
import { loadRecentActivity } from "@/lib/publicLedger";

export const dynamic = "force-dynamic";

// Public: powers the homepage "Recent Activity" feed — a friendly, human
// log of what's been happening ("X ordered a Latte!") rather than a raw
// balance table. No auth required, same as the rest of the public ledger.
export async function GET() {
  const activity = await loadRecentActivity();

  return NextResponse.json({ activity });
}
