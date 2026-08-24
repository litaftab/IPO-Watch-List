"use client";

import { useState } from "react";
import type { CategoryResult } from "@/lib/metrics/types";
import { bandLabel, bandRingColorVar, bandTextClass } from "@/lib/metrics/labels";
import { MetricRow } from "./metric-row";

export function CategoryAccordion({ category, defaultOpen = false }: { category: CategoryResult; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const colorClass = bandTextClass(category.band);

  return (
    <div className="mb-3 rounded-lg border border-border bg-surface px-6 py-5">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="group flex w-full items-center justify-between gap-4 text-left"
      >
        <div className="flex items-center gap-3">
          <span
            className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ background: category.scored ? bandRingColorVar(category.band) : "var(--color-muted-2)" }}
          />
          <span className="text-[15.5px] font-semibold group-hover:text-gold">{category.name}</span>
          <span className="text-[10.5px] text-muted-2">weight {category.weight}%</span>
        </div>
        <div className="flex items-center gap-3.5">
          {category.scored ? (
            <>
              <span className={`text-sm font-bold ${colorClass}`}>{category.score != null ? `${Math.round(category.score)}/100` : "—"}</span>
              <span className={`text-[10.5px] font-bold tracking-wide ${colorClass}`}>
                {category.score != null ? bandLabel(category.band) : "PENDING"}
              </span>
            </>
          ) : (
            <span className="text-[10.5px] font-bold tracking-wide text-muted-2">CONTEXT — NOT SCORED</span>
          )}
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--color-muted-2)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ transform: `rotate(${open ? 90 : 0}deg)`, transition: "transform .15s ease" }}
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </div>
      </button>

      {open && (
        <div className="mt-4">
          {!category.complete && category.scored && category.score != null && (
            <div className="mb-2 text-[11px] text-muted-2">
              Some metrics in this category are still Pending — its weight was redistributed across the ones with data.
            </div>
          )}
          {category.metrics.map((m) => (
            <MetricRow key={m.key} metric={m} />
          ))}
        </div>
      )}
    </div>
  );
}
