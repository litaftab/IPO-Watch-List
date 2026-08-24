import Link from "next/link";
import { notFound } from "next/navigation";
import { getIpoWithScore } from "@/lib/data/ipos";
import { HealthRing } from "@/components/health-ring";
import { CategoryAccordion } from "@/components/category-accordion";
import { datesText, daysLeftText } from "@/lib/format-dates";
import { fmtCr } from "@/lib/metrics/format";
import { ManualOverridePanel } from "@/components/manual-override-panel";

export default async function IpoDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await getIpoWithScore(id);
  if (!item) notFound();

  const { ipo, data, result } = item;
  const issueSize = (data.financials?.freshIssueCr ?? 0) + (data.financials?.ofsCr ?? 0);

  // Default-open the lowest-scoring category among the scored ones, so the
  // thing most worth looking at is visible without extra clicks.
  const scoredWithScore = result.categories.filter((c) => c.scored && c.score != null);
  const defaultOpenKey =
    scoredWithScore.length > 0
      ? scoredWithScore.reduce((a, b) => (a.score! < b.score! ? a : b)).key
      : result.categories[0]?.key;

  return (
    <div className="mx-auto w-full max-w-[1180px] px-10 py-14 pb-24">
      <Link href="/" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted hover:text-gold">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Back to Watchlist
      </Link>

      <div className="mb-2 mt-4.5 flex flex-wrap items-start justify-between gap-6">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2.5">
            <h1 className="m-0 text-[28px] font-semibold tracking-tight">{ipo.name}</h1>
            <span className="rounded border border-border px-1.5 py-0.5 text-[10.5px] font-bold tracking-wide text-muted">{ipo.sector}</span>
            <span className="rounded border border-gold/27 px-1.5 py-0.5 text-[10.5px] font-bold tracking-wide text-gold">
              {ipo.listing_type === "mainboard" ? "Mainboard" : "SME"}
            </span>
          </div>
          <div className="text-[13.5px] text-muted">
            ₹{ipo.price_band_low} – ₹{ipo.price_band_high}
            {issueSize > 0 && <> · {fmtCr(issueSize)}</>} · {datesText(ipo.issue_open_date, ipo.issue_close_date)} ·{" "}
            <span className="text-gold">{daysLeftText(ipo.issue_close_date)}</span>
          </div>
        </div>
        <div className="shrink-0 text-center">
          <HealthRing score={result.composite} band={result.band} size={76} />
          <div className="mt-1 text-[10px] tracking-wide text-muted-2">COMPOSITE HEALTH</div>
        </div>
      </div>

      <div className="mb-7.5 mt-4.5 border-b border-border-soft pb-6 text-xs text-muted-5">
        Composite = Σ (category score × category weight) ÷ {result.categoriesScored === 6 ? "100" : `effective weight, ${result.categoriesScored}/${result.categoriesTotal} categories scored`}
        . Business &amp; Industry is informational only and never counts toward the score. Click a category to expand its metrics.
      </div>

      <div className="mb-6 flex justify-end">
        <Link
          href={`/ipo/${ipo.id}/edit`}
          className="rounded-full border border-border px-4 py-1.5 text-[12.5px] font-semibold text-muted transition-colors hover:border-gold/40 hover:text-text"
        >
          Edit financials
        </Link>
      </div>

      {result.categories.map((cat) => (
        <CategoryAccordion key={cat.key} category={cat} defaultOpen={cat.key === defaultOpenKey} />
      ))}

      <ManualOverridePanel ipoId={ipo.id} data={data} />
    </div>
  );
}
