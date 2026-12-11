"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function PaidToggle({
  id,
  paid,
  canSave,
  onSaved,
}: {
  id: string;
  paid: boolean;
  canSave: boolean;
  /** Poziva se nakon uspješnog spremanja s novom vrijednošću */
  onSaved?: (placeno: boolean) => void;
}) {
  const router = useRouter();
  const [value, setValue] = useState(paid);
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    if (!canSave) {
      setError("Spremanje nije uključeno (GITHUB_TOKEN)");
      return;
    }
    const next = !value;
    setValue(next);
    setError(null);
    const res = await fetch(`/api/bills/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ placeno: next }),
    });
    if (!res.ok) {
      setValue(!next);
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "Greška pri spremanju");
      return;
    }
    if (onSaved) onSaved(next);
    else startTransition(() => router.refresh());
  }

  return (
    <span className="inline-flex flex-col items-end">
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        aria-pressed={value}
        aria-label={value ? "Označi kao neplaćeno" : "Označi kao plaćeno"}
        className={`flex h-6 w-6 items-center justify-center rounded-md border transition-colors ${
          value ? "border-ok bg-ok text-white" : "border-line bg-white hover:border-ink/40"
        } ${busy ? "opacity-50" : ""}`}
      >
        {value && (
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M3 8.5l3.2 3L13 4.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>
      {error && <span className="mt-1 max-w-40 text-right text-[10px] text-late">{error}</span>}
    </span>
  );
}
