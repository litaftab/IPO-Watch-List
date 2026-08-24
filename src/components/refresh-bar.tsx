"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatLoadedAt(iso: string): string {
  const d = new Date(iso);
  const dateText = `${String(d.getDate()).padStart(2, "0")}-${MONTHS[d.getMonth()]}-${d.getFullYear()}`;
  let hours = d.getHours();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  const timeText = `${String(hours).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")} ${ampm}`;
  return `${dateText}, ${timeText}`;
}

/** Every page load is a fresh Supabase read (no caching layer sits in front of
 * it), so "Refresh" is really just re-running the Server Component — this
 * exists for the reassurance/affordance the mockup had, not because data
 * would otherwise go stale. */
export function RefreshBar({ loadedAt }: { loadedAt: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [clickedAt, setClickedAt] = useState<string | null>(null);

  const displayedAt = clickedAt ?? loadedAt;

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4.5 py-3">
      <span className="text-[12.5px] text-muted">Refreshed as on {formatLoadedAt(displayedAt)}</span>
      <button
        type="button"
        disabled={isPending}
        onClick={() =>
          startTransition(() => {
            setClickedAt(new Date().toISOString());
            router.refresh();
          })
        }
        className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-1.5 text-[12.5px] font-semibold text-muted transition-colors hover:border-gold/40 hover:text-text disabled:opacity-50"
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={isPending ? "animate-spin" : undefined}
        >
          <polyline points="23 4 23 10 17 10" />
          <polyline points="1 20 1 14 7 14" />
          <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
        </svg>
        {isPending ? "Refreshing…" : "Refresh"}
      </button>
    </div>
  );
}
