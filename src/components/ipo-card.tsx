import Link from "next/link";
import { HealthRing } from "./health-ring";
import { CategoryChip } from "./category-chip";
import { CATEGORY_ABBR } from "@/lib/metrics/labels";
import { datesText, daysLeftText } from "@/lib/format-dates";
import type { IpoWithScore } from "@/lib/data/ipos";
import { fmtCr } from "@/lib/metrics/format";

export function IpoCard({ item }: { item: IpoWithScore }) {
  const { ipo, result } = item;
  const issueSize = (item.data.financials?.freshIssueCr ?? 0) + (item.data.financials?.ofsCr ?? 0);

  return (
    <Link
      href={`/ipo/${ipo.id}`}
      className="flex flex-col items-center gap-2.5 rounded-lg border border-border bg-surface p-4.5 transition-colors hover:border-gold/47 hover:bg-surface-hover"
    >
      <HealthRing score={result.composite} band={result.band} size={62} />
      <div className="-mt-1.5 text-[9px] tracking-wide text-muted-2">HEALTH SCORE</div>

      <div className="text-center">
        <div className="mb-1 text-[13.5px] font-semibold leading-tight">{ipo.name}</div>
        <div className="text-[9.5px] text-muted">{ipo.sector}</div>
      </div>

      <span className="rounded border border-gold/27 px-1.5 py-0.5 text-[9.5px] font-bold tracking-wide text-gold">
        {ipo.listing_type === "mainboard" ? "Mainboard" : "SME"}
      </span>

      <div className="text-center leading-relaxed">
        <div className="text-[10.5px] text-muted">
          ₹{ipo.price_band_low} – ₹{ipo.price_band_high}
        </div>
        {issueSize > 0 && <div className="text-[10.5px] text-muted">{fmtCr(issueSize)}</div>}
        <div className="text-[10.5px] text-muted">{datesText(ipo.issue_open_date, ipo.issue_close_date)}</div>
        <div className="text-[10.5px] text-gold">{daysLeftText(ipo.issue_close_date)}</div>
      </div>

      <div className="grid w-full grid-cols-4 gap-1">
        {result.categories.map((c) => (
          <CategoryChip
            key={c.key}
            abbr={CATEGORY_ABBR[c.key]}
            score={c.score}
            band={c.band}
            title={`${c.name} — ${c.score != null ? Math.round(c.score) + "/100" : "not yet scored"}`}
          />
        ))}
      </div>
    </Link>
  );
}
