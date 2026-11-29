import { sql } from "@/lib/db";

// Shared by the public API routes and the server-rendered homepage, so both
// always run the exact same queries.

export type PublicEmployeeRow = {
  id: number;
  employee_id: string;
  name: string;
  phone: string | null;
  role: string | null;
  active: boolean;
  created_at: string;
  total_sales: number;
  total_collected: number;
  balance: number;
  last_activity_at: string | null;
};

export type PublicActivityItem = {
  type: "sale" | "collection" | "contra";
  id: number;
  created_at: string;
  label: string;
  quantity: number;
  amount: number;
  employee_name: string;
  employee_code: string;
  is_contra: boolean;
};

// balance_override (when set) is a one-time reconciled snapshot balance
// carried over from the legacy system at the moment an employee was
// imported — it is NOT a permanent freeze. Any sale/collection recorded
// after that employee's row was created is genuinely new activity and
// must be added on top of the override, or it would silently never move
// the employee's balance again. Employees without an override (added
// directly in this app) have no activity that predates their own
// created_at, so this is a no-op for them and behaves exactly as before.
export async function loadEmployeeRows(): Promise<PublicEmployeeRow[]> {
  const db = sql();

  const rows = await db`
    SELECT
      e.id, e.employee_id, e.name, e.phone, e.role, e.active, e.created_at,
      COALESCE(s.total_sales, 0)::float8 AS total_sales,
      COALESCE(c.total_collected, 0)::float8 AS total_collected,
      -(
        COALESCE(e.balance_override, 0)
        + COALESCE((SELECT SUM(sa.total) FROM sales sa WHERE sa.employee_id = e.id AND sa.created_at > e.created_at), 0)
        - COALESCE((SELECT SUM(CASE WHEN co.is_contra THEN -co.amount ELSE co.amount END) FROM collections co WHERE co.employee_id = e.id AND co.created_at > e.created_at), 0)
      )::float8 AS balance,
      GREATEST(s.last_sale_at, c.last_activity_at) AS last_activity_at
    FROM employees e
    LEFT JOIN (
      SELECT employee_id, SUM(total) AS total_sales, MAX(created_at) AS last_sale_at
      FROM sales GROUP BY employee_id
    ) s ON s.employee_id = e.id
    LEFT JOIN (
      SELECT employee_id,
        SUM(CASE WHEN is_contra THEN -amount ELSE amount END) AS total_collected,
        MAX(created_at) AS last_activity_at
      FROM collections GROUP BY employee_id
    ) c ON c.employee_id = e.id
    ORDER BY e.name ASC
  `;

  return rows as PublicEmployeeRow[];
}

export async function loadRecentActivity(): Promise<PublicActivityItem[]> {
  const db = sql();

  const rows = await db`
    SELECT * FROM (
      SELECT
        'sale' AS type,
        s.id,
        s.created_at,
        s.sku_name AS label,
        s.quantity::int AS quantity,
        s.total::float8 AS amount,
        e.name AS employee_name,
        e.employee_id AS employee_code,
        false AS is_contra
      FROM sales s
      JOIN employees e ON e.id = s.employee_id
      UNION ALL
      SELECT
        CASE WHEN c.is_contra THEN 'contra' ELSE 'collection' END AS type,
        c.id,
        c.created_at,
        UPPER(c.method) AS label,
        1 AS quantity,
        c.amount::float8 AS amount,
        e.name AS employee_name,
        e.employee_id AS employee_code,
        c.is_contra
      FROM collections c
      JOIN employees e ON e.id = c.employee_id
    ) t
    ORDER BY created_at DESC
    LIMIT 30
  `;

  return rows as PublicActivityItem[];
}
