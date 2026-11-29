"use client";

import { Component, type ReactNode } from "react";

// One misbehaving section shouldn't blank the whole dashboard (Next's
// default is a full-page "This page couldn't load"). This keeps the sidebar,
// summary and every other tab usable and offers a retry in place.
export default class TabErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("Dashboard section crashed:", error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-[var(--border)] px-6 py-12 text-center">
        <p className="text-sm font-semibold">This section hit a problem</p>
        <p className="max-w-sm text-sm text-[var(--muted)]">
          Nothing was lost — your other sections still work. Try again, or pick another section from the menu.
        </p>
        <button
          type="button"
          onClick={() => this.setState({ failed: false })}
          className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium hover:border-[var(--brand)] hover:text-[var(--brand)]"
        >
          Try again
        </button>
      </div>
    );
  }
}
