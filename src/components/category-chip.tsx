import type { Band } from "@/lib/metrics/types";
import { bandChipClasses } from "@/lib/metrics/labels";

export function CategoryChip({ abbr, score, band, title }: { abbr: string; score: number | null; band: Band | null; title: string }) {
  return (
    <div
      title={title}
      className={`flex flex-col items-center justify-center gap-0.5 rounded-md border px-0.5 py-1 ${bandChipClasses(band)}`}
    >
      <span className="text-[9px] font-bold tracking-wide opacity-85">{abbr}</span>
      <span className="text-[12.5px] font-bold">{score != null ? `${Math.round(score)}%` : "—"}</span>
    </div>
  );
}
