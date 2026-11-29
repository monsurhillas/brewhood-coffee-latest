"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { formatMoney, balanceClass, amountClass } from "@/lib/format";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import ClientTime from "@/components/ledger/ClientTime";
import ScanToPayModal from "@/components/ledger/ScanToPayModal";
import type { PublicActivityItem, PublicEmployeeRow } from "@/lib/publicLedger";

type Employee = PublicEmployeeRow;
type ActivityItem = PublicActivityItem;

type Transaction = {
  type: "sale" | "collection" | "contra";
  id: number;
  created_at: string;
  amount: number;
  description: string;
  trx_id?: string | null;
  note: string | null;
};

const FILTERS: { key: string; label: string }[] = [
  { key: "all", label: "All" },
  { key: "recent_activity", label: "Recent activity" },
  { key: "negative_balance", label: "Has dues" },
  { key: "active_today", label: "Today" },
];

// Same rules the /api/employees route applies, run in the browser so
// switching filters or typing in the search box is instant (the full list is
// already on the page — there's nothing to fetch).
function filterEmployees(rows: Employee[], q: string, status: string): Employee[] {
  const needle = q.trim().toLowerCase();
  let out = rows;
  if (needle) {
    out = out.filter((r) => `${r.name} ${r.employee_id} ${r.phone ?? ""}`.toLowerCase().includes(needle));
  }
  if (status === "negative_balance") {
    out = out.filter((r) => r.balance < 0);
  } else if (status === "active_today") {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    out = out.filter((r) => r.last_activity_at && new Date(r.last_activity_at).getTime() >= startOfToday.getTime());
  }
  return out;
}

function initialsOf(name: string): string {
  return (
    name
      .split(/\s+/)
      .map((w) => w[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?"
  );
}

export default function LedgerHome({
  initialEmployees,
  initialActivity,
}: {
  initialEmployees: Employee[] | null;
  initialActivity: ActivityItem[] | null;
}) {
  const [employees, setEmployees] = useState<Employee[] | null>(initialEmployees);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatusRaw] = useState("all");
  // Lists animate in only after the visitor changes a filter — the first
  // paint must never start from opacity 0.
  const [animate, setAnimate] = useState(false);
  const setStatus = (key: string) => {
    setAnimate(true);
    setStatusRaw(key);
  };
  const [selected, setSelected] = useState<Employee | null>(null);

  // The server-rendered page can be up to 30s old; fetch a fresh copy once
  // it has loaded so balances are current without blocking the first paint.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/employees")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load employees.");
        return res.json();
      })
      .then((data) => {
        if (!cancelled) {
          setEmployees(data.employees);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) setError((prev) => prev ?? "Could not load the employee ledger. Please try again.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const visible = useMemo(() => (employees ? filterEmployees(employees, query, status) : null), [employees, query, status]);
  const withDues = employees ? employees.filter((e) => e.balance < 0).length : null;

  return (
    <div className="flex flex-1 flex-col">
      <header className="bh-glass sticky top-0 z-30 border-b border-[var(--border)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-3" aria-label="BrewHood Coffee home">
            <Logo size={36} />
            <div>
              <p className="whitespace-nowrap text-[15px] font-semibold leading-tight tracking-tight">BrewHood Coffee</p>
              <p className="bh-eyebrow">Employee ledger</p>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/login"
              className="flex h-9 items-center whitespace-nowrap rounded-lg bg-[var(--brand)] px-3.5 text-sm font-medium text-white sm:px-4"
            >
              <span className="sm:hidden">Login</span>
              <span className="hidden sm:inline">Manager login</span>
            </Link>
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 outline-none sm:px-6">
        <section className="pb-8 pt-10 text-center sm:pb-10 sm:pt-16">
          <span className="bh-chip">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Live ledger
          </span>
          <h1 className="mx-auto mt-5 max-w-2xl text-balance text-3xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
            Great coffee,{" "}
            <span className="bg-clip-text text-transparent" style={{ backgroundImage: "var(--brand-grad)" }}>
              honest tabs.
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-[var(--muted)] sm:text-base">
            Every cup, every deposit, every balance — tracked in one place for the whole BrewHood team.
          </p>
          {employees && (
            <p className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm text-[var(--muted)]">
              <span className="bh-chip">{employees.length} people</span>
              <span className="bh-chip">{withDues} with dues</span>
            </p>
          )}
        </section>

        <div className="bh-panel mb-6 flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-3.5">
          <div role="tablist" aria-label="Filter the ledger" className="flex gap-1 overflow-x-auto rounded-xl bg-[var(--surface)] p-1">
            {FILTERS.map((f) => {
              const active = status === f.key;
              return (
                <button
                  key={f.key}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatus(f.key)}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] font-medium sm:px-3.5 ${
                    active
                      ? "bg-[var(--card)] text-[var(--brand-dark)] shadow-[var(--shadow-sm)]"
                      : "text-[var(--muted)] hover:text-[var(--foreground)]"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
          {status !== "recent_activity" && (
            <label className="relative block sm:w-72">
              <span className="sr-only">Search employees</span>
              <svg
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden
              >
                <circle cx="11" cy="11" r="6.5" />
                <path d="M20 20l-4-4" />
              </svg>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name or ID…"
                className="h-10 w-full border border-[var(--border)] bg-transparent pl-9 pr-3 text-sm outline-none"
              />
            </label>
          )}
        </div>

        {status === "recent_activity" ? (
          <ActivityFeed key="activity" initial={initialActivity} animate={animate} />
        ) : error && !employees ? (
          <p className="py-12 text-center text-sm text-red-600">{error}</p>
        ) : visible === null ? (
          <CardSkeletons />
        ) : visible.length === 0 ? (
          <p className="bh-empty bh-empty-lg">{query ? `No one matches “${query}”.` : "No employees match this view yet."}</p>
        ) : (
          <div key={status} className={`${animate ? "bh-stagger " : ""}grid grid-cols-1 gap-3 sm:grid-cols-2`}>
            {visible.map((e) => (
              <EmployeeCard key={e.id} employee={e} onOpen={() => setSelected(e)} />
            ))}
          </div>
        )}
      </main>

      <footer className="mx-auto w-full max-w-5xl px-4 pb-8 text-center text-xs text-[var(--muted)] sm:px-6">
        © BrewHood Coffee · Balances update as entries are recorded.
      </footer>

      {selected && <TransactionModal employee={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function EmployeeCard({ employee: e, onOpen }: { employee: Employee; onOpen: () => void }) {
  const tone =
    e.balance < 0
      ? { label: "Due", cls: "bg-red-500/10 text-red-600 dark:text-red-400" }
      : e.balance > 0
        ? { label: "Advance", cls: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" }
        : { label: "Settled", cls: "bg-[var(--surface)] text-[var(--muted)]" };

  return (
    <button
      onClick={onOpen}
      className="flex flex-col gap-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 text-left hover:border-[var(--brand)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[image:var(--brand-grad)] text-sm font-semibold text-white shadow-sm">
            {initialsOf(e.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold leading-tight">{e.name}</p>
            <p className="truncate text-xs text-[var(--muted)]">{e.role || e.employee_id}</p>
          </div>
        </div>
        {!e.active && <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--muted)]">Inactive</span>}
      </div>
      <div className="flex items-end justify-between gap-3">
        <span className="min-w-0 truncate text-xs text-[var(--muted)]">
          {e.last_activity_at ? (
            <>
              Last activity <ClientTime value={e.last_activity_at} mode="relative" />
            </>
          ) : (
            "No activity yet"
          )}
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          <span className={`text-base font-semibold tracking-tight ${balanceClass(e.balance)}`}>{formatMoney(e.balance)}</span>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${tone.cls}`}>{tone.label}</span>
        </span>
      </div>
    </button>
  );
}

function CardSkeletons() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" aria-busy="true" aria-label="Loading ledger">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
          <div className="flex items-center gap-3">
            <div className="bh-skeleton h-11 w-11 !rounded-full" />
            <div className="space-y-2">
              <div className="bh-skeleton h-4 w-32" />
              <div className="bh-skeleton h-3 w-20" />
            </div>
          </div>
          <div className="mt-5 flex justify-between">
            <div className="bh-skeleton h-3 w-28" />
            <div className="bh-skeleton h-5 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}

function articleFor(label: string): string {
  return /^[aeiou]/i.test(label) ? "an" : "a";
}

function activitySentence(item: ActivityItem): string {
  if (item.type === "sale") {
    if (item.quantity > 1) {
      return `${item.employee_name} ordered ${item.quantity} × ${item.label}!`;
    }
    return `${item.employee_name} ordered ${articleFor(item.label)} ${item.label}!`;
  }
  if (item.type === "collection") {
    return `${item.employee_name} deposited ${formatMoney(item.amount)} advance.`;
  }
  return `${item.employee_name}'s balance was adjusted by ${formatMoney(item.amount)}.`;
}

function activityIcon(item: ActivityItem): string {
  if (item.type === "sale") return "☕";
  if (item.type === "collection") return "💰";
  return "↺";
}

function ActivityFeed({ initial, animate }: { initial: ActivityItem[] | null; animate: boolean }) {
  const [items, setItems] = useState<ActivityItem[] | null>(initial);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/activity")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load activity.");
        return res.json();
      })
      .then((data) => {
        if (!cancelled) {
          setItems(data.activity ?? []);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) setError("Could not load recent activity. Please try again.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error && !items) return <p className="py-12 text-center text-sm text-red-600">{error}</p>;

  if (items === null) {
    return (
      <div className="bh-panel divide-y divide-[var(--border)]" aria-busy="true" aria-label="Loading recent activity">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
            <div className="bh-skeleton h-9 w-9 !rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="bh-skeleton h-4 w-3/4" />
              <div className="bh-skeleton h-3 w-16" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return <p className="bh-empty bh-empty-lg">No activity yet — check back soon.</p>;
  }

  return (
    <div className="bh-panel overflow-hidden">
      <ul className={`${animate ? "bh-stagger " : ""}divide-y divide-[var(--border)]`}>
        {items.map((item) => (
          <li key={`${item.type}-${item.id}`} className="flex items-start gap-3 px-4 py-3.5 sm:px-5">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-base ${
                item.type === "sale" ? "bg-[var(--brand-soft)]" : item.type === "collection" ? "bg-emerald-500/10" : "bg-red-500/10"
              }`}
              aria-hidden
            >
              {activityIcon(item)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{activitySentence(item)}</p>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                <ClientTime value={item.created_at} mode="relative" />
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TransactionModal({ employee, onClose }: { employee: Employee; onClose: () => void }) {
  const [transactions, setTransactions] = useState<Transaction[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [showPay, setShowPay] = useState(false);
  const owesMoney = employee.balance < 0;

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/employees/${employee.id}/transactions`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed");
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setTransactions(data.transactions ?? []);
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true);
          setTransactions([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [employee.id]);

  // Esc closes, and the page behind doesn't scroll while the sheet is open.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !showPay) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, showPay]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${employee.name} — transaction history`}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-lg)] sm:rounded-2xl sm:p-6"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[image:var(--brand-grad)] text-sm font-semibold text-white shadow-sm">
              {initialsOf(employee.name)}
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold leading-tight">{employee.name}</h2>
              <p className="text-sm">
                <span className="text-[var(--muted)]">Balance </span>
                <span className={`font-semibold ${balanceClass(employee.balance)}`}>{formatMoney(employee.balance)}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--brand-soft)] hover:text-[var(--foreground)]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <Link
          href={`/e/${employee.id}`}
          className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-[var(--brand)] hover:underline"
        >
          Open personal ledger link →
        </Link>

        {owesMoney && (
          <button
            onClick={() => setShowPay(true)}
            className="mb-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#E2136E] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.99]"
          >
            <span aria-hidden>📱</span> Scan to Pay {formatMoney(-employee.balance)}
          </button>
        )}

        <h3 className="bh-eyebrow mb-2">Transaction history · last 20</h3>

        {transactions === null ? (
          <div className="space-y-3" aria-busy="true" aria-label="Loading transactions">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex justify-between gap-4 py-1">
                <div className="space-y-2">
                  <div className="bh-skeleton h-4 w-40" />
                  <div className="bh-skeleton h-3 w-24" />
                </div>
                <div className="bh-skeleton h-4 w-16" />
              </div>
            ))}
          </div>
        ) : failed ? (
          <p className="bh-empty">Could not load transactions. Please try again.</p>
        ) : transactions.length === 0 ? (
          <p className="bh-empty">No transactions yet.</p>
        ) : (
          <ul className="divide-y divide-[var(--border)]">
            {transactions.map((t) => (
              <li key={`${t.type}-${t.id}`} className="flex items-center justify-between gap-4 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium">{t.description}</p>
                  <p className="text-xs text-[var(--muted)]">
                    <ClientTime value={t.created_at} mode="datetime" />
                  </p>
                  {t.trx_id && <p className="font-mono text-xs text-[var(--muted)]">Trx ID: {t.trx_id}</p>}
                </div>
                <span className={`shrink-0 font-semibold ${amountClass(t.type)}`}>
                  {t.type === "collection" ? "+" : "−"}
                  {formatMoney(t.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {showPay && <ScanToPayModal employee={employee} onClose={() => setShowPay(false)} />}
    </div>
  );
}
