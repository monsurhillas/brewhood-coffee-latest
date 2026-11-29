import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { loadEmployeeRows } from "@/lib/publicLedger";

export const dynamic = "force-dynamic";

// Public: powers the homepage ledger. No auth required, matches the
// original BrewHood Ledger public directory.
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const status = request.nextUrl.searchParams.get("status") ?? "all";

  const rows = await loadEmployeeRows();

  let filtered = rows.filter((r) => {
    if (!q) return true;
    const hay = `${r.name} ${r.employee_id} ${r.phone ?? ""}`.toLowerCase();
    return hay.includes(q.toLowerCase());
  });

  const now = Date.now();
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  if (status === "active") {
    filtered = filtered.filter((r) => r.active);
  } else if (status === "active_today") {
    filtered = filtered.filter(
      (r) => r.last_activity_at && new Date(r.last_activity_at).getTime() >= startOfToday.getTime()
    );
  } else if (status === "negative_balance") {
    filtered = filtered.filter((r) => r.balance < 0);
  } else if (status === "recent_activity") {
    filtered = filtered.filter(
      (r) => r.last_activity_at && now - new Date(r.last_activity_at).getTime() <= 7 * 24 * 60 * 60 * 1000
    );
  }

  return NextResponse.json({ employees: filtered });
}

// Protected: manual single-employee add (bulk add happens via CSV import).
export async function POST(request: NextRequest) {
  const session = await requireSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body?.employee_id || !body?.name) {
    return NextResponse.json({ error: "employee_id and name are required." }, { status: 400 });
  }

  const db = sql();
  try {
    const rows = await db`
      INSERT INTO employees (employee_id, name, phone, role)
      VALUES (${body.employee_id}, ${body.name}, ${body.phone ?? null}, ${body.role ?? null})
      RETURNING id, employee_id, name, phone, role, active, created_at
    `;
    return NextResponse.json({ employee: rows[0] }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to add employee.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
