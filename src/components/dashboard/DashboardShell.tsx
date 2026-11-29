"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import CommandPalette, { type PaletteItem } from "@/components/dashboard/CommandPalette";
import TabSkeleton from "@/components/dashboard/TabSkeleton";
import TabErrorBoundary from "@/components/dashboard/TabErrorBoundary";
import { GROUP_ORDER, TABS, type TabKey } from "@/components/dashboard/tabsConfig";
import {
  AdvanceIcon,
  DownloadIcon,
  DueIcon,
  ExternalIcon,
  GridIcon,
  LogoutIcon,
  MenuIcon,
  PeopleIcon,
  PlusIcon,
  SearchIcon,
  TabIcon,
  XIcon,
} from "@/components/dashboard/icons";
import { formatMoney } from "@/lib/format";

/* Every tab is its own chunk. The dashboard used to ship all twelve tabs
   (plus the charting library behind Analytics) in the first download; now
   the browser only fetches the tab being shown, and the rest are warmed up
   on hover/idle so switching still feels instant. */
const loading = () => <TabSkeleton />;
const SaleEntryTab = dynamic(() => import("@/components/dashboard/tabs/SaleEntryTab"), { loading });
const CollectionEntryTab = dynamic(() => import("@/components/dashboard/tabs/CollectionEntryTab"), { loading });
const TempSalesTab = dynamic(() => import("@/components/dashboard/tabs/TempSalesTab"), { loading });
const ManagerCostTab = dynamic(() => import("@/components/dashboard/tabs/ManagerCostTab"), { loading });
const BulkUploadTab = dynamic(() => import("@/components/dashboard/tabs/BulkUploadTab"), { loading });
const InvoiceTab = dynamic(() => import("@/components/dashboard/tabs/InvoiceTab"), { loading });
const EmployeeLedgerTab = dynamic(() => import("@/components/dashboard/tabs/EmployeeLedgerTab"), { loading });
const SkusTab = dynamic(() => import("@/components/dashboard/tabs/SkusTab"), { loading });
const SalaryTab = dynamic(() => import("@/components/dashboard/tabs/SalaryTab"), { loading });
const AnalyticsTab = dynamic(() => import("@/components/dashboard/tabs/AnalyticsTab"), { loading });
const ReportsTab = dynamic(() => import("@/components/dashboard/tabs/ReportsTab"), { loading });
const DownloadsTab = dynamic(() => import("@/components/dashboard/tabs/DownloadsTab"), { loading });
const AdminTab = dynamic(() => import("@/components/dashboard/tabs/AdminTab"), { loading });
const AddEmployeeModal = dynamic(() => import("@/components/dashboard/AddEmployeeModal"), { ssr: false });

const PRELOAD: Record<TabKey, () => Promise<unknown>> = {
  sale: () => import("@/components/dashboard/tabs/SaleEntryTab"),
  collection: () => import("@/components/dashboard/tabs/CollectionEntryTab"),
  temp_sales: () => import("@/components/dashboard/tabs/TempSalesTab"),
  cost: () => import("@/components/dashboard/tabs/ManagerCostTab"),
  bulk: () => import("@/components/dashboard/tabs/BulkUploadTab"),
  invoices: () => import("@/components/dashboard/tabs/InvoiceTab"),
  ledger: () => import("@/components/dashboard/tabs/EmployeeLedgerTab"),
  skus: () => import("@/components/dashboard/tabs/SkusTab"),
  salary: () => import("@/components/dashboard/tabs/SalaryTab"),
  analytics: () => import("@/components/dashboard/tabs/AnalyticsTab"),
  reports: () => import("@/components/dashboard/tabs/ReportsTab"),
  download: () => import("@/components/dashboard/tabs/DownloadsTab"),
  admin: () => import("@/components/dashboard/tabs/AdminTab"),
};

// The tabs a manager uses all day get a slot in the phone's bottom bar.
const BOTTOM_NAV_PRIORITY: TabKey[] = ["sale", "collection", "temp_sales", "cost"];
// Warmed up shortly after first paint, once the browser is idle.
const IDLE_PRELOAD: TabKey[] = ["collection", "temp_sales", "cost"];

const TAB_COOKIE = "bh_tab";

type Summary = {
  outstanding: number;
  tempDue?: number;
  advance: number;
  employeeCount: number;
  activeEmployeeCount: number;
};

export default function DashboardShell({
  managerName,
  isSuperAdmin,
  allowedTabs,
  initialTab,
}: {
  managerName: string;
  isSuperAdmin: boolean;
  allowedTabs: string[];
  initialTab?: string;
}) {
  const visibleTabs = useMemo(
    () =>
      TABS.filter((t) => {
        if (t.key === "admin") return isSuperAdmin;
        return isSuperAdmin || allowedTabs.includes(t.key);
      }),
    [isSuperAdmin, allowedTabs],
  );
  const canExportReports = isSuperAdmin || allowedTabs.includes("reports") || allowedTabs.includes("download");

  const isVisibleKey = useCallback((key: string | null | undefined): key is TabKey => !!key && visibleTabs.some((t) => t.key === key), [visibleTabs]);

  const [tab, setTab] = useState<TabKey>(() => (isVisibleKey(initialTab) ? initialTab : (visibleTabs[0]?.key ?? "sale")));
  const [addEmployeeOpen, setAddEmployeeOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [refreshToken, setRefreshToken] = useState(0);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Tab content only animates after the manager actually switches tabs.
  const [switched, setSwitched] = useState(false);

  const bumpRefresh = () => setRefreshToken((v) => v + 1);

  const selectTab = useCallback(
    (key: TabKey) => {
      setSidebarOpen(false);
      setSwitched(true);
      setTab((current) => {
        if (current === key) return current;
        window.scrollTo({ top: 0, behavior: "instant" });
        return key;
      });
      try {
        const secure = window.location.protocol === "https:" ? "; secure" : "";
        document.cookie = `${TAB_COOKIE}=${key}; path=/dashboard; max-age=31536000; samesite=lax${secure}`;
        // One history entry per tab, so the browser Back button walks back
        // through tabs instead of dumping the manager out of the dashboard.
        if (window.location.hash !== `#${key}`) window.history.pushState(null, "", `#${key}`);
      } catch {
        // storage/history unavailable — navigation still works in-memory
      }
    },
    [],
  );

  const preload = useCallback((key: TabKey) => {
    PRELOAD[key]?.().catch(() => {});
  }, []);

  // Deep links (#salary) and the Back/Forward buttons.
  useEffect(() => {
    const fromHash = () => {
      const key = window.location.hash.replace(/^#/, "");
      if (isVisibleKey(key)) setTab(key);
    };
    const onNav = () => {
      setSwitched(true);
      fromHash();
    };
    fromHash();
    window.addEventListener("hashchange", onNav);
    window.addEventListener("popstate", onNav);
    return () => {
      window.removeEventListener("hashchange", onNav);
      window.removeEventListener("popstate", onNav);
    };
  }, [isVisibleKey]);

  // Warm up the likeliest next tabs when the browser has nothing better to do.
  useEffect(() => {
    // Respect data-saver mode and very slow connections: skip the warm-up.
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (conn?.saveData || conn?.effectiveType === "slow-2g" || conn?.effectiveType === "2g") return;
    const run = () => IDLE_PRELOAD.filter(isVisibleKey).forEach(preload);
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(run, { timeout: 4000 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(run, 2000);
    return () => window.clearTimeout(id);
  }, [isVisibleKey, preload]);

  // Auto-logout: sessions have a fixed lifetime (see src/lib/sessionPolicy.ts)
  // regardless of activity, enforced server-side in src/lib/auth.ts and
  // src/proxy.ts. Providers.tsx polls the session every 5 minutes so a tab
  // left open all shift notices the cutoff on its own; once that poll comes
  // back "unauthenticated" (session expired, not "never logged in" — this
  // component only renders after the server already confirmed a session),
  // send the manager back to the login page instead of leaving them staring
  // at a dashboard where every action will now silently 401.
  const router = useRouter();
  const { status } = useSession();
  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?error=SessionExpired");
    }
  }, [status, router]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/summary")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) setSummary(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [refreshToken]);

  // Lock body scroll while the mobile nav drawer is open; Esc closes it.
  useEffect(() => {
    if (!sidebarOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [sidebarOpen]);

  // Cmd/Ctrl + K opens the jump menu from anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const initials =
    managerName
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toUpperCase() || "M";

  const activeTabMeta = visibleTabs.find((t) => t.key === tab);

  const bottomTabs = useMemo(() => {
    const preferred = BOTTOM_NAV_PRIORITY.map((k) => visibleTabs.find((t) => t.key === k)).filter((t): t is (typeof visibleTabs)[number] => !!t);
    if (preferred.length >= 4) return preferred.slice(0, 4);
    const rest = visibleTabs.filter((t) => !preferred.includes(t));
    return [...preferred, ...rest].slice(0, 4);
  }, [visibleTabs]);

  const paletteItems: PaletteItem[] = useMemo(() => {
    const go: PaletteItem[] = visibleTabs.map((t) => ({
      id: `tab-${t.key}`,
      label: t.label,
      hint: t.desc,
      group: t.group,
      icon: <TabIcon tabKey={t.key} />,
      run: () => selectTab(t.key),
    }));
    const actions: PaletteItem[] = [];
    if (visibleTabs.length > 0) {
      actions.push({ id: "act-add-employee", label: "Add employee", hint: "Create a new employee profile", group: "Actions", icon: <PlusIcon />, run: () => setAddEmployeeOpen(true) });
    }
    if (canExportReports) {
      actions.push({ id: "act-export", label: "Export employees (CSV)", hint: "Download the current directory", group: "Actions", icon: <DownloadIcon />, run: () => { const a = document.createElement("a"); a.href = "/api/reports/export?type=employees"; a.click(); } });
    }
    actions.push({ id: "act-public", label: "View public ledger", hint: "What employees see", group: "Actions", icon: <ExternalIcon />, run: () => router.push("/") });
    return [...go, ...actions];
  }, [visibleTabs, canExportReports, selectTab, router]);

  const renderTab = () => {
    switch (tab) {
      case "sale": return <SaleEntryTab onSaved={bumpRefresh} />;
      case "collection": return <CollectionEntryTab onSaved={bumpRefresh} />;
      case "temp_sales": return <TempSalesTab onSaved={bumpRefresh} />;
      case "cost": return <ManagerCostTab onSaved={bumpRefresh} />;
      case "bulk": return <BulkUploadTab onSaved={bumpRefresh} />;
      case "invoices": return <InvoiceTab />;
      case "ledger": return <EmployeeLedgerTab />;
      case "analytics": return <AnalyticsTab key={refreshToken} />;
      case "reports": return <ReportsTab />;
      case "download": return <DownloadsTab />;
      case "skus": return <SkusTab />;
      case "salary": return <SalaryTab onSaved={bumpRefresh} />;
      case "admin": return <AdminTab />;
      default: return null;
    }
  };

  return (
    <div className="flex min-h-screen overflow-x-hidden">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden
        />
      )}

      {/* Pinned on desktop (fixed, not part of the scrolling flow) so it
          stays put while the main column scrolls; on mobile it's the same
          fixed element sliding in/out as a drawer. */}
      <aside
        aria-label="Sections"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[var(--border)] bg-[var(--card)] transition-transform duration-300 ease-[var(--ease-out)] md:z-30 md:w-64 md:translate-x-0 ${
          sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3 px-4 py-4">
          <Logo size={38} />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold leading-tight tracking-tight">BrewHood Coffee</p>
            <p className="bh-eyebrow mt-0.5">Manager Dashboard</p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
            className="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--brand-soft)] md:hidden"
          >
            <XIcon />
          </button>
        </div>

        <div className="px-3 pb-2">
          <button
            type="button"
            onClick={() => {
              setSidebarOpen(false);
              setPaletteOpen(true);
            }}
            className="flex w-full items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--muted)] hover:border-[var(--brand)]"
          >
            <SearchIcon />
            <span className="flex-1 text-left">Jump to…</span>
            <span className="hidden md:inline-flex">
              <span className="bh-kbd">Ctrl K</span>
            </span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-2" aria-label="Dashboard sections">
          {GROUP_ORDER.map((group) => {
            const items = visibleTabs.filter((t) => t.group === group);
            if (items.length === 0) return null;
            return (
              <div key={group} className="mb-4 last:mb-0">
                <p className="bh-eyebrow mb-1 px-3">{group}</p>
                <div className="space-y-0.5">
                  {items.map((t) => {
                    const active = tab === t.key;
                    return (
                      <button
                        key={t.key}
                        onClick={() => selectTab(t.key)}
                        onMouseEnter={() => preload(t.key)}
                        onFocus={() => preload(t.key)}
                        onTouchStart={() => preload(t.key)}
                        aria-current={active ? "page" : undefined}
                        className={`group relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                          active
                            ? "bg-[var(--brand-soft)] text-[var(--brand-dark)]"
                            : "text-[var(--foreground)]/75 hover:bg-[var(--brand-soft)] hover:text-[var(--foreground)]"
                        }`}
                      >
                        <span
                          className={`absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[var(--brand)] transition-opacity ${
                            active ? "opacity-100" : "opacity-0"
                          }`}
                          aria-hidden
                        />
                        <span className={active ? "text-[var(--brand)]" : "text-[var(--muted)] group-hover:text-[var(--brand)]"}>
                          <TabIcon tabKey={t.key} />
                        </span>
                        <span className="truncate">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-[var(--border)] p-3">
          <Link
            href="/"
            className="mb-2 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[var(--muted)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand)]"
          >
            <ExternalIcon />
            View Public Ledger
          </Link>
          <div className="flex items-center gap-3 rounded-xl bg-[var(--surface)] px-3 py-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[image:var(--brand-grad)] text-xs font-semibold text-white shadow-sm">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium leading-tight">{managerName}</p>
              <p className="truncate text-xs text-[var(--muted)]">{isSuperAdmin ? "Super Admin" : "Team Member"}</p>
            </div>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              title="Log out"
              aria-label="Log out"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--brand-soft)] hover:text-[var(--foreground)]"
            >
              <LogoutIcon />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col md:ml-64">
        <header className="bh-glass sticky top-0 z-30 flex items-center gap-2 border-b border-[var(--border)] px-4 py-2.5 md:px-8">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] hover:border-[var(--brand)] hover:text-[var(--brand)] md:hidden"
          >
            <MenuIcon />
          </button>
          <div className="mr-auto flex min-w-0 items-center gap-2 text-sm md:hidden">
            <Logo size={26} />
            <span className="truncate font-semibold">{activeTabMeta?.label ?? "Dashboard"}</span>
          </div>
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="mr-auto hidden w-64 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm text-[var(--muted)] hover:border-[var(--brand)] md:flex"
          >
            <SearchIcon />
            <span className="flex-1 whitespace-nowrap text-left">Search…</span>
            <span className="bh-kbd">Ctrl K</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Search"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted)] hover:border-[var(--brand)] hover:text-[var(--brand)] md:hidden"
            >
              <SearchIcon />
            </button>
            {visibleTabs.length > 0 && (
              <button
                onClick={() => setAddEmployeeOpen(true)}
                className="flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 text-xs font-medium hover:border-[var(--brand)] hover:text-[var(--brand)]"
              >
                <PlusIcon />
                <span className="hidden sm:inline">Add Employee</span>
              </button>
            )}
            {canExportReports && (
              <a
                href="/api/reports/export?type=employees"
                className="hidden h-9 items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 text-xs font-medium hover:border-[var(--brand)] hover:text-[var(--brand)] sm:flex"
              >
                <DownloadIcon />
                <span className="hidden lg:inline">Export CSV</span>
              </a>
            )}
            <ThemeToggle />
          </div>
        </header>

        <main id="main" tabIndex={-1} className="flex-1 px-4 pb-28 pt-5 outline-none md:px-8 md:pb-10 md:pt-7">
          <div className="mb-5">
            <p className="text-sm text-[var(--muted)]">
              Welcome back, <span className="font-medium text-[var(--foreground)]">{managerName.trim().split(/\s+/)[0] || "there"}</span>
            </p>
          </div>

          <section aria-label="Account summary" className="mb-6 grid grid-cols-3 gap-2.5 sm:gap-4">
            <StatCard
              label="Outstanding"
              shortLabel="Due"
              value={summary ? formatMoney(summary.outstanding) : null}
              sub={summary && summary.tempDue && summary.tempDue > 0 ? `incl. ${formatMoney(summary.tempDue)} temporary` : "owed by customers"}
              accent="var(--danger)"
              icon={<DueIcon />}
            />
            <StatCard
              label="Advance"
              value={summary ? formatMoney(summary.advance) : null}
              sub="paid in advance"
              accent="var(--success)"
              icon={<AdvanceIcon />}
            />
            <StatCard
              label="Employees"
              value={summary ? String(summary.activeEmployeeCount) : null}
              sub={summary ? `active of ${summary.employeeCount} total` : undefined}
              accent="var(--brand)"
              icon={<PeopleIcon />}
            />
          </section>

          {visibleTabs.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] p-10 text-center">
              <p className="text-sm font-medium">You don&apos;t have access to any section yet</p>
              <p className="text-sm text-[var(--muted)]">Ask your admin to grant you a tab to get started.</p>
            </div>
          ) : (
            <>
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-soft)] text-[var(--brand)]">
                  <TabIcon tabKey={tab} />
                </span>
                <div className="min-w-0">
                  <p className="bh-eyebrow">{activeTabMeta?.group}</p>
                  <h1 className="bh-page-title truncate">{activeTabMeta?.label}</h1>
                  <p className="mt-0.5 text-sm text-[var(--muted)]">{activeTabMeta?.desc}</p>
                </div>
              </div>
              <div key={tab} className={`bh-panel p-4 md:p-6 ${switched ? "animate-fade-in" : ""}`}>
                <TabErrorBoundary key={tab}>{renderTab()}</TabErrorBoundary>
              </div>
            </>
          )}
        </main>
      </div>

      {/* Phone navigation: the day's four main tabs under the thumb. */}
      {visibleTabs.length > 0 && (
        <nav
          aria-label="Quick navigation"
          className="bh-glass fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-[var(--border)] pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          {bottomTabs.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => selectTab(t.key)}
                onTouchStart={() => preload(t.key)}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 px-1 pb-2 pt-2.5 text-[11px] font-medium ${
                  active ? "text-[var(--brand)]" : "text-[var(--muted)]"
                }`}
              >
                <span className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${active ? "bg-[var(--brand-soft)]" : ""}`}>
                  <TabIcon tabKey={t.key} />
                </span>
                <span className="max-w-full truncate">{t.short}</span>
              </button>
            );
          })}
          <button
            onClick={() => setSidebarOpen(true)}
            className="flex flex-col items-center gap-0.5 px-1 pb-2 pt-2.5 text-[11px] font-medium text-[var(--muted)]"
          >
            <span className="flex h-7 w-12 items-center justify-center rounded-full">
              <GridIcon />
            </span>
            <span>More</span>
          </button>
        </nav>
      )}

      <CommandPalette open={paletteOpen} items={paletteItems} onClose={() => setPaletteOpen(false)} />

      {addEmployeeOpen && (
        <AddEmployeeModal onClose={() => setAddEmployeeOpen(false)} onImported={bumpRefresh} />
      )}
    </div>
  );
}

function StatCard({
  label,
  shortLabel,
  value,
  sub,
  accent,
  icon,
}: {
  label: string;
  shortLabel?: string;
  value: string | null;
  sub?: string;
  accent: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="bh-stat min-w-0 p-3 pt-4 sm:p-4 sm:pt-5" style={{ "--stat-accent": accent } as React.CSSProperties}>
      <div className="flex items-start justify-between gap-2">
        <p className="bh-eyebrow truncate">
          {shortLabel ? <span className="sm:hidden">{shortLabel}</span> : null}
          <span className={shortLabel ? "hidden sm:inline" : ""}>{label}</span>
        </p>
        <span
          className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:flex"
          style={{ background: `color-mix(in srgb, ${accent} 12%, transparent)`, color: accent }}
        >
          {icon}
        </span>
      </div>
      {value === null ? (
        <div className="bh-skeleton mt-2 h-7 w-24 max-w-full" />
      ) : (
        <p className="mt-1 truncate text-base font-semibold leading-tight tracking-tight sm:mt-1.5 sm:text-2xl">{value}</p>
      )}
      {sub ? <p className="mt-0.5 hidden truncate text-xs text-[var(--muted)] sm:block">{sub}</p> : null}
    </div>
  );
}
