import type { TabKey } from "@/components/dashboard/tabsConfig";

/* ---------- Icons ----------
   Small hand-drawn stroke icons (24x24 grid, currentColor) — no icon
   library dependency, kept minimal on purpose. */

export function iconProps() {
  return {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none" as const,
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
}

export function TabIcon({ tabKey }: { tabKey: TabKey }) {
  const p = iconProps();
  switch (tabKey) {
    case "sale":
      return (
        <svg {...p}>
          <circle cx="9" cy="20" r="1.3" />
          <circle cx="17" cy="20" r="1.3" />
          <path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 8H6" />
        </svg>
      );
    case "collection":
      return (
        <svg {...p}>
          <rect x="3" y="6" width="18" height="13" rx="2" />
          <path d="M3 10h18" />
          <circle cx="16" cy="14.5" r="1.4" />
        </svg>
      );
    case "temp_sales":
      return (
        <svg {...p}>
          <circle cx="12" cy="8" r="3.2" />
          <path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" strokeDasharray="2.2 2.2" />
        </svg>
      );
    case "cost":
      return (
        <svg {...p}>
          <path d="M6 3h12v16l-2-1.2L14 19l-2-1.2L10 19l-2-1.2L6 19V3Z" />
          <path d="M9 8h6M9 12h6" />
        </svg>
      );
    case "bulk":
      return (
        <svg {...p}>
          <path d="M12 15V4M8 8l4-4 4 4" />
          <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
        </svg>
      );
    case "invoices":
      return (
        <svg {...p}>
          <path d="M7 3h7l4 4v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />
          <path d="M14 3v4h4" />
          <path d="M9 13h6M9 17h6" />
        </svg>
      );
    case "ledger":
      return (
        <svg {...p}>
          <path d="M4 5c3-1.5 6-1.5 8 0v14c-2-1.5-5-1.5-8 0V5Z" />
          <path d="M20 5c-3-1.5-6-1.5-8 0v14c2-1.5 5-1.5 8 0V5Z" />
        </svg>
      );
    case "analytics":
      return (
        <svg {...p}>
          <rect x="4" y="12" width="3.2" height="8" />
          <rect x="10.4" y="7" width="3.2" height="13" />
          <rect x="16.8" y="3" width="3.2" height="17" />
        </svg>
      );
    case "reports":
      return (
        <svg {...p}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M3 9h18M8 3v4M16 3v4" />
        </svg>
      );
    case "download":
      return (
        <svg {...p}>
          <path d="M12 4v11M8 11l4 4 4-4" />
          <path d="M4 17v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
        </svg>
      );
    case "skus":
      return (
        <svg {...p}>
          <path d="M21 8l-9-5-9 5 9 5 9-5Z" />
          <path d="M3 8v8l9 5 9-5V8" />
          <path d="M12 13v8" />
        </svg>
      );
    case "salary":
      return (
        <svg {...p}>
          <rect x="3" y="6" width="18" height="13" rx="2" />
          <circle cx="12" cy="12.5" r="2.6" />
          <path d="M3 10h2M19 10h2M3 15h2M19 15h2" />
        </svg>
      );
    case "admin":
      return (
        <svg {...p}>
          <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      );
    default:
      return null;
  }
}

export function DueIcon() {
  const p = iconProps();
  return (
    <svg {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v6l4 2" />
    </svg>
  );
}

export function AdvanceIcon() {
  const p = iconProps();
  return (
    <svg {...p}>
      <path d="M12 21c4.5-3 7-6.5 7-10a7 7 0 1 0-14 0c0 3.5 2.5 7 7 10Z" />
      <circle cx="12" cy="11" r="2.4" />
    </svg>
  );
}

export function PeopleIcon() {
  const p = iconProps();
  return (
    <svg {...p}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" />
      <path d="M16 5.2a3 3 0 0 1 0 5.6M18 14.8c1.8.7 3 2.3 3 5.2" />
    </svg>
  );
}

export function PlusIcon() {
  const p = iconProps();
  return (
    <svg {...p}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function DownloadIcon() {
  const p = iconProps();
  return (
    <svg {...p}>
      <path d="M12 4v11M8 11l4 4 4-4" />
      <path d="M4 17v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
    </svg>
  );
}

export function MenuIcon() {
  const p = iconProps();
  return (
    <svg {...p}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function XIcon() {
  const p = iconProps();
  return (
    <svg {...p}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function ExternalIcon() {
  const p = iconProps();
  return (
    <svg {...p}>
      <path d="M14 4h6v6" />
      <path d="M20 4l-9 9" />
      <path d="M19 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" />
    </svg>
  );
}

export function LogoutIcon() {
  const p = iconProps();
  return (
    <svg {...p}>
      <path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  );
}

export function SearchIcon() {
  const p = iconProps();
  return (
    <svg {...p}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M20 20l-4-4" />
    </svg>
  );
}

export function GridIcon() {
  const p = iconProps();
  return (
    <svg {...p}>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
    </svg>
  );
}

export function EnterIcon() {
  const p = iconProps();
  return (
    <svg {...p} width={14} height={14}>
      <path d="M20 5v6a3 3 0 0 1-3 3H5" />
      <path d="M9 10l-4 4 4 4" />
    </svg>
  );
}
