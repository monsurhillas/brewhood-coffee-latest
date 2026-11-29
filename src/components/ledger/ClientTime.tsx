"use client";

import { useSyncExternalStore } from "react";
import { formatDate, formatRelativeTime } from "@/lib/format";

const noopSubscribe = () => () => {};

// Times depend on the viewer's clock and time zone, so they can't be part of
// the server-rendered HTML (the server's "now" and zone differ and React would
// flag a hydration mismatch). The server snapshot is blank; once hydrated the
// browser's own snapshot supplies the real text.
export default function ClientTime({ value, mode = "relative" }: { value: string | Date; mode?: "relative" | "datetime" }) {
  const text = useSyncExternalStore(
    noopSubscribe,
    () => (mode === "relative" ? formatRelativeTime(value) : formatDate(value)),
    () => "",
  );
  return <span className="inline-block min-h-[1em] min-w-[3ch] align-bottom">{text || " "}</span>;
}
