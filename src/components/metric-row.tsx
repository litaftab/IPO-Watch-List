import type { MetricResult } from "@/lib/metrics/types";
import { bandTextClass } from "@/lib/metrics/labels";

function InfoIcon({ className }: { className?: string }) {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className={className}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}

export function MetricRow({ metric }: { metric: MetricResult }) {
  const colorClass = bandTextClass(metric.band);
  return (
    <div className="border-t border-border-soft py-4 first:border-t-0 first:pt-1">
      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-3">
        <span className="text-sm font-semibold">{metric.name}</span>
        <span className={`text-[15px] font-bold ${colorClass}`}>{metric.resultText}</span>
      </div>
      <div className="mb-0.5 text-xs text-muted-4">
        <span className="text-muted-3">Formula</span> — {metric.formula}
      </div>
      <div className="mb-0.5 text-xs text-muted-4">
        <span className="text-muted-3">Calculation</span> — {metric.calcText}
      </div>
      {metric.note && (
        <div className={`mb-0.5 mt-1.5 flex items-start gap-1.5 text-[11.5px] leading-relaxed ${colorClass}`}>
          <InfoIcon className="mt-0.5 shrink-0" />
          <span>{metric.note}</span>
        </div>
      )}
      <div className="mt-1.5 flex justify-between text-[10.5px] text-muted-5">
        <span>Weight: {metric.weightInCat}% of category</span>
        <span>Source: {metric.source}</span>
      </div>
    </div>
  );
}
