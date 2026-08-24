import Link from "next/link";
import { listIposWithScores } from "@/lib/data/ipos";
import { IpoCard } from "@/components/ipo-card";
import { RefreshBar } from "@/components/refresh-bar";
import { daysUntil } from "@/lib/format-dates";

type ListingFilter = "all" | "mainboard" | "sme";
type SortKey = "score" | "closing";

export default async function WatchlistPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; sort?: string }>;
}) {
  const params = await searchParams;
  const filter = (params.filter as ListingFilter) ?? "all";
  const sort = (params.sort as SortKey) ?? "score";

  const loadedAt = new Date().toISOString();
  const items = await listIposWithScores();
  const filtered = filter === "all" ? items : items.filter((i) => i.ipo.listing_type === filter);
  const sorted = [...filtered].sort((a, b) =>
    sort === "score"
      ? (b.result.composite ?? -1) - (a.result.composite ?? -1)
      : daysUntil(a.ipo.issue_close_date) - daysUntil(b.ipo.issue_close_date)
  );

  const filterLink = (f: ListingFilter) => `/?filter=${f}&sort=${sort}`;
  const sortLink = (s: SortKey) => `/?filter=${filter}&sort=${s}`;
  const filterClass = (f: ListingFilter) =>
    `rounded-full border px-4 py-1.5 text-[12.5px] font-semibold tracking-wide transition-colors ${
      filter === f ? "border-gold/40 bg-gold/13 text-gold" : "border-border text-muted hover:border-gold/40 hover:text-text"
    }`;
  const sortClass = (s: SortKey) =>
    `rounded-full border px-4 py-1.5 text-[12.5px] font-semibold tracking-wide transition-colors ${
      sort === s ? "border-gold/40 bg-gold/13 text-gold" : "border-border text-muted hover:border-gold/40 hover:text-text"
    }`;

  return (
    <div className="mx-auto w-full max-w-[1180px] px-10 py-14 pb-24">
      <div className="mb-3 text-[11px] font-bold tracking-[0.14em] text-gold">INDIA · PRIMARY MARKET</div>
      <div className="mb-2 flex flex-wrap items-end justify-between gap-4">
        <h1 className="m-0 text-[32px] font-semibold tracking-tight">IPO Watchlist</h1>
        <div className="flex items-center gap-2">
          <span className="mr-1 text-[11.5px] text-muted-2">Sort</span>
          <Link href={sortLink("score")} className={sortClass("score")}>
            Health Score
          </Link>
          <Link href={sortLink("closing")} className={sortClass("closing")}>
            Closing Soon
          </Link>
        </div>
      </div>
      <div className="mb-2.5 text-sm text-muted">
        Live screening across 7 weighted categories, built from RHP filings and exchange bidding data.
      </div>
      <div className="mb-5 text-xs italic leading-relaxed text-muted-2">
        This tracker is made based on personal understanding and basic financial knowledge. Always do your own research before investing.
      </div>

      <RefreshBar loadedAt={loadedAt} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[12px] text-muted-3">
          {items.length} IPO{items.length === 1 ? "" : "s"} tracked. Don&rsquo;t see one here yet?
        </span>
        <Link
          href="/ipo/new"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-gold bg-gold px-4 py-1.5 text-[12.5px] font-bold text-ink transition-colors hover:border-gold-hover hover:bg-gold-hover"
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add IPO Manually
        </Link>
      </div>

      <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-border-soft pb-5">
        <div className="flex gap-2">
          <Link href={filterLink("all")} className={filterClass("all")}>
            All
          </Link>
          <Link href={filterLink("mainboard")} className={filterClass("mainboard")}>
            Mainboard
          </Link>
          <Link href={filterLink("sme")} className={filterClass("sme")}>
            SME
          </Link>
        </div>
        <div className="flex items-center gap-3.5 text-[11px] text-muted-2">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-good" />
            Healthy ≥70
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-caution" />
            Caution 40–69
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-weak" />
            Weak &lt;40
          </span>
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface p-10 text-center text-muted">
          No IPOs yet. <Link href="/ipo/new" className="text-gold hover:text-gold-hover">Add one manually</Link> to get started.
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3.5">
          {sorted.map((item) => (
            <IpoCard key={item.ipo.id} item={item} />
          ))}
        </div>
      )}

      <div className="mt-8 text-[11.5px] leading-relaxed text-muted-5">
        Formulas follow public RHP disclosures and NSE/BSE bidding-data conventions; ratios with an undefined or unavailable
        denominator are shown as NM (Not Meaningful) or Pending rather than a raw value.
      </div>
    </div>
  );
}
