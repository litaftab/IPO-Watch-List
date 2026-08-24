// Hand-written row shapes matching supabase/schema.sql — snake_case, as returned
// by supabase-js. Kept minimal (only columns the app actually reads/writes).

export interface IpoRow {
  id: string;
  name: string;
  sector: string;
  business_description: string | null;
  listing_type: "mainboard" | "sme";
  price_band_low: number;
  price_band_high: number;
  issue_open_date: string;
  issue_close_date: string;
  listing_date: string | null;
  status: "upcoming" | "open" | "closed" | "listed";
  created_at: string;
  updated_at: string;
}

export interface IpoFinancialsRow {
  ipo_id: string;
  diluted_eps: number | null;
  book_value_per_share: number | null;
  revenue_y0: number | null;
  revenue_y3: number | null;
  pat_y0: number | null;
  pat_y3: number | null;
  debt: number | null;
  equity: number | null;
  ebit: number | null;
  capital_employed: number | null;
  ocf: number | null;
  pat: number | null;
  revenue: number | null;
  net_worth: number | null;
  rpt: number | null;
  promoter_pre: number | null;
  promoter_post: number | null;
  fresh_issue_cr: number | null;
  ofs_cr: number | null;
  lock_in_days: number | null;
  pledged_shares: number | null;
  total_promoter_shares: number | null;
  auditor_changes_in_3y: number | null;
  contingent_liabilities: number | null;
  updated_at: string;
  updated_by: string | null;
}

export interface GmpSnapshotRow {
  id: string;
  ipo_id: string;
  fetched_at: string;
  gmp_value: number | null;
  source: "live" | "manual";
}

export interface PeerValuationRow {
  ipo_id: string;
  sector_median_pe: number | null;
  peer_avg_pe: number | null;
  sector_pe: number | null;
  nifty_pe: number | null;
  fetched_at: string | null;
  source: "live" | "manual" | null;
}
