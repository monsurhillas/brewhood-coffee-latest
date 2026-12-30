import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireTab } from "@/lib/session";

export const dynamic = "force-dynamic";

const MAX_NAME = 120;
const MAX_PHONE = 30;
const MAX_ROLE = 80;

// Collapses whitespace; an empty result means "no value".
function clean(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (typeof v !== "string") return null;
  const t = v.replace(/\s+/g, " ").trim();
  return t === "" ? null : t;
}

// Manager-only: edit a customer's profile (name, phone, role, active status).
// The customer ID (employee_id) is deliberately not editable — it is the key
// the public share link and imports rely on. Only fields present in the body
// are touched, so partial updates are safe.
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { response } = await requireTab("ledger");
  if (response) return response;

  const { id } = await params;
  const employeeId = Number(id);
  if (!Number.isInteger(employeeId) || employeeId <= 0) {
    return NextResponse.json({ error: "Invalid customer id." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const hasName = "name" in body;
  const hasPhone = "phone" in body;
  const hasRole = "role" in body;
  const hasActive = "active" in body;
  if (!hasName && !hasPhone && !hasRole && !hasActive) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  let name: string | null = null;
  if (hasName) {
    name = clean(body.name);
    if (!name) return NextResponse.json({ error: "Name can't be empty." }, { status: 400 });
    if (name.length > MAX_NAME) {
      return NextResponse.json({ error: `Name must be ${MAX_NAME} characters or fewer.` }, { status: 400 });
    }
  }

  let phone: string | null = null;
  if (hasPhone) {
    phone = clean(body.phone);
    if (phone) {
      if (phone.length > MAX_PHONE || !/^[0-9+\-()\s]+$/.test(phone) || phone.replace(/\D/g, "").length < 6) {
        return NextResponse.json(
          { error: "Enter a valid phone number (digits, spaces, +, -, parentheses)." },
          { status: 400 }
        );
      }
    }
  }

  let role: string | null = null;
  if (hasRole) {
    role = clean(body.role);
    if (role && role.length > MAX_ROLE) {
      return NextResponse.json({ error: `Role must be ${MAX_ROLE} characters or fewer.` }, { status: 400 });
    }
  }

  let active: boolean | null = null;
  if (hasActive) {
    if (typeof body.active !== "boolean") {
      return NextResponse.json({ error: "Active must be true or false." }, { status: 400 });
    }
    active = body.active;
  }

  const db = sql();
  const rows = await db`
    UPDATE employees
    SET
      name = CASE WHEN ${hasName} THEN ${name} ELSE name END,
      phone = CASE WHEN ${hasPhone} THEN ${phone} ELSE phone END,
      role = CASE WHEN ${hasRole} THEN ${role} ELSE role END,
      active = CASE WHEN ${hasActive} THEN ${active} ELSE active END
    WHERE id = ${employeeId}
    RETURNING id, employee_id, name, phone, role, active, created_at
  `;

  if (rows.length === 0) {
    return NextResponse.json({ error: "Customer not found." }, { status: 404 });
  }
  return NextResponse.json({ employee: rows[0] });
}
