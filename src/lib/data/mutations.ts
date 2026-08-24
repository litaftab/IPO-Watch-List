"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server-client";

const numOrNull = z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().nullable());
const intOrNull = z.preprocess((v) => (v === "" || v == null ? null : parseInt(String(v), 10)), z.number().int().nullable());
const textOrNull = z.preprocess((v) => (v === "" || v == null ? null : String(v)), z.string().nullable());

// NOT exported: a "use server" file may only export async functions — a zod
// schema object breaks the module the moment an action is actually invoked
// (page GETs still render fine, which is why this only surfaces on submit).
const ipoFormSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1, "Company name is required"),
  sector: z.string().min(1, "Sector is required"),
  businessDescription: textOrNull,
  listingType: z.enum(["mainboard", "sme"]),
  priceBandLow: z.coerce.number().positive(),
  priceBandHigh: z.coerce.number().positive(),
  issueOpenDate: z.string().min(1),
  issueCloseDate: z.string().min(1),
  status: z.enum(["upcoming", "open", "closed", "listed"]),

  dilutedEps: numOrNull,
  bookValuePerShare: numOrNull,
  revenueY0: numOrNull,
  revenueY3: numOrNull,
  patY0: numOrNull,
  patY3: numOrNull,
  debt: numOrNull,
  equity: numOrNull,
  ebit: numOrNull,
  capitalEmployed: numOrNull,
  ocf: numOrNull,
  pat: numOrNull,
  revenue: numOrNull,
  netWorth: numOrNull,
  rpt: numOrNull,
  promoterPre: numOrNull,
  promoterPost: numOrNull,
  freshIssueCr: numOrNull,
  ofsCr: numOrNull,
  lockInDays: intOrNull,
  pledgedShares: numOrNull,
  totalPromoterShares: numOrNull,
  auditorChangesIn3y: intOrNull,
  contingentLiabilities: numOrNull,
});

export interface FormActionState {
  ok: boolean;
  errors?: Record<string, string>;
  message?: string;
}

/** Upserts an IPO's static info + financials in one call, then redirects to its drilldown. */
export async function saveIpoAction(_prev: FormActionState, formData: FormData): Promise<FormActionState> {
  const raw = Object.fromEntries(formData.entries());
  const parsed = ipoFormSchema.safeParse(raw);

  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] = issue.message;
    return { ok: false, errors, message: "Please fix the highlighted fields." };
  }

  const v = parsed.data;
  const supabase = getSupabaseServerClient();

  const ipoPayload = {
    name: v.name,
    sector: v.sector,
    business_description: v.businessDescription,
    listing_type: v.listingType,
    price_band_low: v.priceBandLow,
    price_band_high: v.priceBandHigh,
    issue_open_date: v.issueOpenDate,
    issue_close_date: v.issueCloseDate,
    status: v.status,
  };

  let ipoId = v.id;
  if (ipoId) {
    const { error } = await supabase.from("ipos").update(ipoPayload).eq("id", ipoId);
    if (error) return { ok: false, message: `Could not save: ${error.message}` };
  } else {
    const { data, error } = await supabase.from("ipos").insert(ipoPayload).select("id").single();
    if (error) return { ok: false, message: `Could not save: ${error.message}` };
    ipoId = data.id;
  }

  const financialsPayload = {
    ipo_id: ipoId,
    diluted_eps: v.dilutedEps,
    book_value_per_share: v.bookValuePerShare,
    revenue_y0: v.revenueY0,
    revenue_y3: v.revenueY3,
    pat_y0: v.patY0,
    pat_y3: v.patY3,
    debt: v.debt,
    equity: v.equity,
    ebit: v.ebit,
    capital_employed: v.capitalEmployed,
    ocf: v.ocf,
    pat: v.pat,
    revenue: v.revenue,
    net_worth: v.netWorth,
    rpt: v.rpt,
    promoter_pre: v.promoterPre,
    promoter_post: v.promoterPost,
    fresh_issue_cr: v.freshIssueCr,
    ofs_cr: v.ofsCr,
    lock_in_days: v.lockInDays,
    pledged_shares: v.pledgedShares,
    total_promoter_shares: v.totalPromoterShares,
    auditor_changes_in_3y: v.auditorChangesIn3y,
    contingent_liabilities: v.contingentLiabilities,
    updated_by: "manual",
  };
  const { error: finError } = await supabase.from("ipo_financials").upsert(financialsPayload, { onConflict: "ipo_id" });
  if (finError) return { ok: false, message: `Saved company info, but financials failed: ${finError.message}` };

  revalidatePath("/");
  revalidatePath(`/ipo/${ipoId}`);
  redirect(`/ipo/${ipoId}`);
}

const manualGmpSchema = z.object({ ipoId: z.string().uuid(), gmpValue: numOrNull });

/** Manual override for GMP — same shape a live fetch would write, source='manual'. */
export async function saveManualGmpAction(formData: FormData): Promise<FormActionState> {
  const parsed = manualGmpSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { ok: false, message: "Invalid GMP value." };
  const v = parsed.data;

  const supabase = getSupabaseServerClient();
  const { error } = await supabase
    .from("ipo_gmp_snapshots")
    .insert({ ipo_id: v.ipoId, gmp_value: v.gmpValue, source: "manual" });
  if (error) return { ok: false, message: error.message };

  revalidatePath(`/ipo/${v.ipoId}`);
  revalidatePath("/");
  return { ok: true };
}

const manualPeerSchema = z.object({
  ipoId: z.string().uuid(),
  sectorMedianPe: numOrNull,
  peerAvgPe: numOrNull,
  sectorPe: numOrNull,
  niftyPe: numOrNull,
});

/** Manual override for peer valuation — overwrite-in-place (no time-series value here). */
export async function saveManualPeerValuationAction(formData: FormData): Promise<FormActionState> {
  const parsed = manualPeerSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { ok: false, message: "Invalid peer valuation data." };
  const v = parsed.data;

  const supabase = getSupabaseServerClient();
  const { error } = await supabase.from("ipo_peer_valuation").upsert(
    {
      ipo_id: v.ipoId,
      sector_median_pe: v.sectorMedianPe,
      peer_avg_pe: v.peerAvgPe,
      sector_pe: v.sectorPe,
      nifty_pe: v.niftyPe,
      fetched_at: new Date().toISOString(),
      source: "manual",
    },
    { onConflict: "ipo_id" }
  );
  if (error) return { ok: false, message: error.message };

  revalidatePath(`/ipo/${v.ipoId}`);
  revalidatePath("/");
  return { ok: true };
}
