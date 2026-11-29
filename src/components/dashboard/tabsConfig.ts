export const TABS = [
  { key: "sale", label: "Sale Entry", short: "Sale", group: "Daily entry", desc: "Book a sale against an employee's account." },
  { key: "collection", label: "Collection Entry", short: "Collection", group: "Daily entry", desc: "Record cash, bKash or bank payments received." },
  { key: "temp_sales", label: "Temp Sales", short: "Temp Sales", group: "Daily entry", desc: "Sell to people without a profile and collect their dues later." },
  { key: "cost", label: "Manager Cost", short: "Cost", group: "Daily entry", desc: "Log the day's running costs and expenses." },
  { key: "bulk", label: "Bulk Upload", short: "Bulk Upload", group: "Daily entry", desc: "Import many sales or collections from a spreadsheet at once." },
  { key: "invoices", label: "Invoices", short: "Invoices", group: "Records", desc: "Generate and share invoices for your customers." },
  { key: "ledger", label: "Employee Ledger", short: "Ledger", group: "Records", desc: "Every sale and collection, employee by employee." },
  { key: "skus", label: "SKUs", short: "SKUs", group: "Records", desc: "Manage your menu items and prices." },
  { key: "salary", label: "Salary", short: "Salary", group: "Records", desc: "Run payroll and track settlements." },
  { key: "analytics", label: "Analytics", short: "Analytics", group: "Insights", desc: "Revenue, products and trends at a glance." },
  { key: "reports", label: "Day-wise Reports", short: "Reports", group: "Insights", desc: "A day-by-day view of everything that happened." },
  { key: "download", label: "Download Reports", short: "Downloads", group: "Insights", desc: "Export clean CSV files for any period." },
  // Not in adminUsers.TAB_KEYS on purpose — it's never one of the tabs a
  // super admin can hand out. Only isSuperAdmin below decides whether this
  // shows up at all.
  { key: "admin", label: "Admin", short: "Admin", group: "Settings", desc: "Control who on your team can see and do what." },
] as const;

export const GROUP_ORDER = ["Daily entry", "Records", "Insights", "Settings"] as const;

export type TabKey = (typeof TABS)[number]["key"];
