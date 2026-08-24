import "server-only";
import { getSupabaseServerClient } from "@/lib/supabase/server-client";
import { computeComposite } from "@/lib/metrics/compute-score";
import type { IpoInputData } from "@/lib/metrics/types";
import type { GmpSnapshotRow, IpoFinancialsRow, IpoRow, PeerValuationRow } from "./types";

function toFinancials(row: IpoFinancialsRow | undefined): IpoInputData["financials"] {
  if (!row) return null;
  return {
    dilutedEps: row.diluted_eps,
    bookValuePerShare: row.book_value_per_share,
    revenueY0: row.revenue_y0,
    revenueY3: row.revenue_y3,
    patY0: row.pat_y0,
    patY3: row.pat_y3,
    debt: row.debt,
    equity: row.equity,
    ebit: row.ebit,
    capitalEmployed: row.capital_employed,
    ocf: row.ocf,
    pat: row.pat,
    revenue: row.revenue,
    netWorth: row.net_worth,
    rpt: row.rpt,
    promoterPre: row.promoter_pre,
    promoterPost: row.promoter_post,
    freshIssueCr: row.fresh_issue_cr,
    ofsCr: row.ofs_cr,
    lockInDays: row.lock_in_days,
    pledgedShares: row.pledged_shares,
    totalPromoterShares: row.total_promoter_shares,
    auditorChangesIn3y: row.auditor_changes_in_3y,
    contingentLiabilities: row.contingent_liabilities,
  };
}

function toGmp(row: GmpSnapshotRow | undefined): IpoInputData["gmp"] {
  if (!row) return null;
  return { gmpValue: row.gmp_value, fetchedAt: row.fetched_at, source: row.source };
}

function toPeerValuation(row: PeerValuationRow | undefined): IpoInputData["peerValuation"] {
  if (!row) return null;
  return {
    sectorMedianPe: row.sector_median_pe,
    peerAvgPe: row.peer_avg_pe,
    sectorPe: row.sector_pe,
    niftyPe: row.nifty_pe,
    fetchedAt: row.fetched_at,
    source: row.source,
  };
}

/** Reduces a list of snapshot-style rows (already ordered) to the latest one per ipo_id. */
function latestByIpoId<T extends { ipo_id: string }>(rows: T[]): Map<string, T> {
  const map = new Map<string, T>();
  for (const row of rows) {
    if (!map.has(row.ipo_id)) map.set(row.ipo_id, row);
  }
  return map;
}

export interface IpoWithScore {
  ipo: IpoRow;
  data: IpoInputData;
  result: ReturnType<typeof computeComposite>;
}

/** Fetches every IPO plus its latest financials/GMP/peer data, scored. */
export async function listIposWithScores(): Promise<IpoWithScore[]> {
  const supabase = getSupabaseServerClient();

  const { data: ipos, error: iposError } = await supabase
    .from("ipos")
    .select("*")
    .order("issue_close_date", { ascending: true });
  if (iposError) throw iposError;
  if (!ipos || ipos.length === 0) return [];

  const ids = ipos.map((i) => i.id);

  const [{ data: financials }, { data: gmps }, { data: peers }] = await Promise.all([
    supabase.from("ipo_financials").select("*").in("ipo_id", ids),
    supabase.from("ipo_gmp_snapshots").select("*").in("ipo_id", ids).order("fetched_at", { ascending: false }),
    supabase.from("ipo_peer_valuation").select("*").in("ipo_id", ids),
  ]);

  const financialsByIpo = new Map((financials as IpoFinancialsRow[] | null)?.map((f) => [f.ipo_id, f]) ?? []);
  const latestGmp = latestByIpoId((gmps as GmpSnapshotRow[] | null) ?? []);
  const peerByIpo = new Map((peers as PeerValuationRow[] | null)?.map((p) => [p.ipo_id, p]) ?? []);

  return (ipos as IpoRow[]).map((ipo) => {
    const data: IpoInputData = {
      sector: ipo.sector,
      businessDescription: ipo.business_description,
      listingType: ipo.listing_type,
      issuePrice: ipo.price_band_high,
      financials: toFinancials(financialsByIpo.get(ipo.id)),
      gmp: toGmp(latestGmp.get(ipo.id)),
      peerValuation: toPeerValuation(peerByIpo.get(ipo.id)),
    };
    return { ipo, data, result: computeComposite(data) };
  });
}

/** Fetches one IPO by id, scored, or null if it doesn't exist. */
export async function getIpoWithScore(id: string): Promise<IpoWithScore | null> {
  const supabase = getSupabaseServerClient();

  const { data: ipo, error } = await supabase.from("ipos").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!ipo) return null;

  const [{ data: financials }, { data: gmp }, { data: peer }] = await Promise.all([
    supabase.from("ipo_financials").select("*").eq("ipo_id", id).maybeSingle(),
    supabase.from("ipo_gmp_snapshots").select("*").eq("ipo_id", id).order("fetched_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("ipo_peer_valuation").select("*").eq("ipo_id", id).maybeSingle(),
  ]);

  const data: IpoInputData = {
    sector: (ipo as IpoRow).sector,
    businessDescription: (ipo as IpoRow).business_description,
    listingType: (ipo as IpoRow).listing_type,
    issuePrice: (ipo as IpoRow).price_band_high,
    financials: toFinancials((financials as IpoFinancialsRow | null) ?? undefined),
    gmp: toGmp((gmp as GmpSnapshotRow | null) ?? undefined),
    peerValuation: toPeerValuation((peer as PeerValuationRow | null) ?? undefined),
  };

  return { ipo: ipo as IpoRow, data, result: computeComposite(data) };
}

/** Raw rows (no scoring) — for prefilling the edit form. */
export async function getIpoRawForEdit(id: string): Promise<{ ipo: IpoRow; financials: IpoFinancialsRow | null } | null> {
  const supabase = getSupabaseServerClient();
  const { data: ipo, error } = await supabase.from("ipos").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!ipo) return null;

  const { data: financials } = await supabase.from("ipo_financials").select("*").eq("ipo_id", id).maybeSingle();
  return { ipo: ipo as IpoRow, financials: (financials as IpoFinancialsRow | null) ?? null };
}
