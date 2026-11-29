"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { EnterIcon, SearchIcon } from "@/components/dashboard/icons";

export type PaletteItem = {
  id: string;
  label: string;
  hint?: string;
  group: string;
  icon?: React.ReactNode;
  run: () => void;
};

// Cmd/Ctrl+K jump menu: type a few letters, arrow to a destination, Enter.
// Saves a manager with twelve tabs from hunting through the sidebar.
export default function CommandPalette({
  open,
  items,
  onClose,
}: {
  open: boolean;
  items: PaletteItem[];
  onClose: () => void;
}) {
  // Mounted fresh on every open, so the query and highlighted row start
  // clean without any reset logic.
  return open ? <PaletteDialog items={items} onClose={onClose} /> : null;
}

function PaletteDialog({ items, onClose }: { items: PaletteItem[]; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => `${i.label} ${i.hint ?? ""} ${i.group}`.toLowerCase().includes(q));
  }, [items, query]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function choose(i: number) {
    const item = results[i];
    if (!item) return;
    onClose();
    item.run();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(results.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(active);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-black/40 px-4 pt-[12vh]"
      onMouseDown={onClose}
      onKeyDown={onKeyDown}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Jump to"
        onMouseDown={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-lg)]"
      >
        <div className="flex items-center gap-3 border-b border-[var(--border)] px-4">
          <span className="text-[var(--muted)]">
            <SearchIcon />
          </span>
          <input
            ref={inputRef}
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            placeholder="Jump to a section or action…"
            aria-label="Search sections and actions"
            className="h-12 w-full !border-0 !bg-transparent !shadow-none text-sm outline-none"
          />
          <span className="bh-kbd">Esc</span>
        </div>
        <ul ref={listRef} role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-[var(--muted)]">Nothing matches “{query}”.</li>}
          {results.map((item, i) => {
            const showGroup = i === 0 || results[i - 1].group !== item.group;
            return (
              <li key={item.id} role="presentation">
                {showGroup && <p className="bh-eyebrow px-3 pb-1 pt-2">{item.group}</p>}
                <button
                  type="button"
                  role="option"
                  aria-selected={i === active}
                  data-idx={i}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(i)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm ${
                    i === active ? "bg-[var(--brand-soft)] text-[var(--brand-dark)]" : "text-[var(--foreground)]"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      i === active ? "bg-[image:var(--brand-grad)] text-white" : "bg-[var(--surface)] text-[var(--muted)]"
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{item.label}</span>
                    {item.hint && <span className="block truncate text-xs text-[var(--muted)]">{item.hint}</span>}
                  </span>
                  {i === active && (
                    <span className="text-[var(--muted)]">
                      <EnterIcon />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
