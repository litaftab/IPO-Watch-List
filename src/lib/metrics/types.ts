export type Direction = "higher-better" | "lower-better";
export type NmPolicy = "zero" | "exclude-redistribute";
export type Band = "good" | "caution" | "weak" | "pending";

export interface IpoFinancials {
  dilutedEps: number | null;
  bookValuePerShare: number | null;
  revenueY0: number | null;
  revenueY3: number | null;
  patY0: number | null;
  patY3: number | null;
  debt: number | null;
  equity: number | null;
  ebit: number | null;
  capitalEmployed: number | null;
  ocf: number | null;
  pat: number | null;
  revenue: number | null;
  netWorth: number | null;
  rpt: number | null;
  promoterPre: number | null;
  promoterPost: number | null;
  freshIssueCr: number | null;
  ofsCr: number | null;
  lockInDays: number | null;
  pledgedShares: number | null;
  totalPromoterShares: number | null;
  auditorChangesIn3y: number | null;
  contingentLiabilities: number | null;
}

export interface GmpData {
  gmpValue: number | null;
  fetchedAt: string | null;
  source: "live" | "manual" | null;
}

export interface PeerValuationData {
  sectorMedianPe: number | null;
  peerAvgPe: number | null;
  sectorPe: number | null;
  niftyPe: number | null;
  fetchedAt: string | null;
  source: "live" | "manual" | null;
}

export interface IpoInputData {
  sector: string;
  businessDescription: string | null;
  listingType: "mainboard" | "sme";
  issuePrice: number; // price_band_high — the cap price, used for every valuation calc
  financials: IpoFinancials | null;
  gmp: GmpData | null;
  peerValuation: PeerValuationData | null;
}

/** Raw output of a single metric's compute() function, before scoring is applied. */
export interface MetricComputed {
  raw: number | null;
  resultText: string;
  formula: string;
  calcText: string;
  note?: string;
}

/** A metric after scoring — what the UI renders one row from. */
export interface MetricResult extends MetricComputed {
  key: string;
  name: string;
  weightInCat: number;
  subScore: number | null; // 0-100, null when excluded from the category average
  band: Band;
  source: string;
  scored: boolean; // false for purely informational (non-numeric) metrics
}

export interface CategoryResult {
  key: string;
  name: string;
  weight: number; // overall weight out of 100
  scored: boolean; // false for categories that are informational-only by design (Business & Industry)
  complete: boolean; // true if every scored metric had a usable value
  score: number | null; // 0-100, null if scored=false or nothing usable
  band: Band | null;
  metrics: MetricResult[];
}

export interface CompositeResult {
  composite: number | null; // 0-100
  band: Band | null;
  categoriesScored: number;
  categoriesTotal: number;
  categories: CategoryResult[];
}
