import type { Band } from "@/lib/metrics/types";
import { bandRingColorVar } from "@/lib/metrics/labels";

export function HealthRing({ score, band, size = 62 }: { score: number | null; band: Band | null; size?: number }) {
  const r = 26;
  const circumference = 2 * Math.PI * r;
  const pct = score ?? 0;
  const dash = `${((pct / 100) * circumference).toFixed(1)} ${circumference.toFixed(1)}`;
  const color = bandRingColorVar(band);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={r} fill="none" stroke="var(--color-border-soft)" strokeWidth="5" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={dash}
          transform="rotate(-90 32 32)"
        />
      </svg>
      <div
        className="absolute inset-0 flex items-center justify-center font-bold"
        style={{ color, fontSize: size * 0.29 }}
      >
        {score != null ? Math.round(score) : "–"}
      </div>
    </div>
  );
}
