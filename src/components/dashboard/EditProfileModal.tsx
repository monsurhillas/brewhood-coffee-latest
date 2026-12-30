"use client";

import { useEffect, useRef, useState } from "react";

export type ProfileFields = {
  id: number;
  employee_id: string;
  name: string;
  phone: string | null;
  role: string | null;
  active: boolean;
};

const inputClass =
  "w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--brand)]";

// Manager-only editor for a customer's profile. The customer ID is shown but
// read-only: it keys the public share link and CSV imports.
export default function EditProfileModal({
  profile,
  onClose,
  onSaved,
}: {
  profile: ProfileFields;
  onClose: () => void;
  onSaved: (updated: ProfileFields) => void;
}) {
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [role, setRole] = useState(profile.role ?? "");
  const [active, setActive] = useState(profile.active);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const dirty =
    name.trim() !== profile.name ||
    phone.trim() !== (profile.phone ?? "") ||
    role.trim() !== (profile.role ?? "") ||
    active !== profile.active;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Name can't be empty.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/employees/${profile.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, role, active }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Failed to update profile.");
      onSaved({ ...profile, ...data.employee });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile.");
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-label="Edit customer profile"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="flex w-full max-w-md flex-col gap-4 rounded-2xl bg-[var(--card)] p-6"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-medium">Edit profile</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]"
          >
            Close
          </button>
        </div>

        <label className="flex flex-col gap-1 text-xs text-[var(--muted)]">
          Customer ID
          <input value={profile.employee_id} readOnly disabled className={`${inputClass} opacity-60`} />
        </label>

        <label className="flex flex-col gap-1 text-xs text-[var(--muted)]">
          Full name
          <input
            ref={nameRef}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={120}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1 text-xs text-[var(--muted)]">
          Phone
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            maxLength={30}
            placeholder="Optional"
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1 text-xs text-[var(--muted)]">
          Role
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            maxLength={80}
            placeholder="Optional"
            className={inputClass}
          />
        </label>

        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="mt-0.5"
          />
          <span>
            Active
            <span className="block text-xs text-[var(--muted)]">
              Inactive customers stay in the ledger but are marked as inactive.
            </span>
          </span>
        </label>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || !dirty}
            className="rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
