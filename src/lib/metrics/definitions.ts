import type { Direction, IpoInputData, MetricComputed, NmPolicy } from "./types";
import { fmt0, fmtCr, fmtPP, fmtPctPlain, fmtPctSigned, fmtX } from "./format";

/**
 * One metric's full definition: how to compute its raw value/display text from
 * the IPO's data, and the rubric that turns that raw value into a 0-100 sub-score.
 *
 * `scored: false` marks a purely informational metric (no natural good/bad
 * direction) — it renders in the UI but is excluded from category scoring,
 * with its weight redistributed across the category's other metrics.
 */
export interface MetricDef {
  key: string;
  name: string;
  weightInCat: number;
  source: string;
  scored: boolean;
  direction?: Direction;
  good?: number;
  bad?: number;
  nmPolicy?: NmPolicy;
  compute: (d: IpoInputData) => MetricComputed;
}

export interface CategoryDef {
  key: string;
  name: string;
  weight: number;
  /** false = informational only; excluded from the composite, weight redistributed. */
  scored: boolean;
  metrics: MetricDef[];
}

const RHP = "Company RHP/DRHP (SEBI filing)";
const RHP_FIN = "Company RHP, restated financials";
const RHP_DERIVED = "Derived from RHP financials";
const RHP_CF = "Company RHP, cash flow statement";
const RHP_OBJECTS = "Company RHP — Objects of the Issue";
const RHP_RPT = "Company RHP, related-party disclosures";
const RHP_PROMOTER = "Company RHP, promoter shareholding";
const RHP_AUDITOR = "Company RHP, auditor history";
const RHP_CONTINGENT = "Company RHP, contingent liabilities note";
const RHP_LOCKIN = "Company RHP — anchor lock-in schedule";
const GMP_SOURCE = "Chittorgarh / InvestorGain, closing-day GMP (live)";
const PEER_SOURCE = "NSE sector indices / listed-peer comparison (live)";
const BULK_DEAL = "NSE/BSE bulk-deal data (post-listing)";

// ── Business & Industry — informational only, not scored ──────────────────
const biz: CategoryDef = {
  key: "biz",
  name: "Business & Industry",
  weight: 8,
  scored: false,
  metrics: [
    {
      key: "businessDescription",
      name: "Business Description",
      weightInCat: 40,
      source: "Manually entered",
      scored: false,
      compute: (d) => ({
        raw: null,
        resultText: d.businessDescription?.trim() ? d.businessDescription.trim() : "Not yet entered",
        formula: "Free text — what the company actually does, revenue mix, cyclicality",
        calcText: "No formula: qualitative context, entered from the RHP's \"Our Business\" chapter or your own research",
      }),
    },
    {
      key: "sectorSegment",
      name: "Sector & Listing Segment",
      weightInCat: 30,
      source: "Company RHP / NSE-BSE issue classification",
      scored: false,
      compute: (d) => ({
        raw: null,
        resultText: `${d.sector} · ${d.listingType === "mainboard" ? "Mainboard" : "SME"}`,
        formula: "Classified at RHP filing / exchange listing category",
        calcText: "As disclosed in the RHP cover page and exchange filing",
      }),
    },
    {
      key: "revenueScale",
      name: "Revenue Scale",
      weightInCat: 30,
      source: RHP_FIN,
      scored: false,
      compute: (d) => {
        const revenue = d.financials?.revenue ?? null;
        return {
          raw: null,
          resultText: revenue != null ? fmtCr(revenue) : "Pending",
          formula: "Latest full-year revenue, as restated in the RHP",
          calcText: "Frames whether the growth rate below is off a small or large base",
        };
      },
    },
  ],
};

// ── Financial Health & Earnings Quality ────────────────────────────────────
const financial: CategoryDef = {
  key: "financial",
  name: "Financial Health & Earnings Quality",
  weight: 31,
  scored: true,
  metrics: [
    {
      key: "revenueCagr3y",
      name: "Revenue CAGR (3yr)",
      weightInCat: 15,
      source: RHP_FIN,
      scored: true,
      direction: "higher-better",
      good: 25,
      bad: 0,
      nmPolicy: "exclude-redistribute",
      compute: (d) => {
        const y0 = d.financials?.revenueY0 ?? null;
        const y3 = d.financials?.revenueY3 ?? null;
        if (y0 == null || y3 == null || y0 <= 0) {
          return {
            raw: null,
            resultText: "NM",
            formula: "(Revenue Yr3 ÷ Revenue Yr0)^(1/3) − 1",
            calcText: "Base-year revenue is zero, negative, or not yet entered",
            note: "A compound growth rate is undefined from a non-positive starting value.",
          };
        }
        const cagr = (Math.pow(y3 / y0, 1 / 3) - 1) * 100;
        return {
          raw: cagr,
          resultText: fmtPctSigned(cagr),
          formula: "(Revenue Yr3 ÷ Revenue Yr0)^(1/3) − 1",
          calcText: `(${fmtCr(y3)} ÷ ${fmtCr(y0)})^(1/3) − 1`,
        };
      },
    },
    {
      key: "patCagr3y",
      name: "PAT CAGR (3yr)",
      weightInCat: 15,
      source: RHP_FIN,
      scored: true,
      direction: "higher-better",
      good: 25,
      bad: 0,
      nmPolicy: "exclude-redistribute",
      compute: (d) => {
        const y0 = d.financials?.patY0 ?? null;
        const y3 = d.financials?.patY3 ?? null;
        if (y0 == null || y3 == null || y0 <= 0) {
          return {
            raw: null,
            resultText: "NM",
            formula: "(PAT Yr3 ÷ PAT Yr0)^(1/3) − 1",
            calcText: y0 != null ? `Base-year PAT was ${fmtCr(y0)} (a loss)` : "Base-year PAT not yet entered",
            note: "CAGR is undefined for a negative starting value — check the absolute PAT trend instead.",
          };
        }
        const cagr = (Math.pow(y3 / y0, 1 / 3) - 1) * 100;
        return {
          raw: cagr,
          resultText: fmtPctSigned(cagr),
          formula: "(PAT Yr3 ÷ PAT Yr0)^(1/3) − 1",
          calcText: `(${fmtCr(y3)} ÷ ${fmtCr(y0)})^(1/3) − 1`,
        };
      },
    },
    {
      key: "netProfitMargin",
      name: "Net Profit Margin",
      weightInCat: 15,
      source: RHP_DERIVED,
      scored: true,
      direction: "higher-better",
      good: 15,
      bad: -10,
      nmPolicy: "exclude-redistribute",
      compute: (d) => {
        const pat = d.financials?.pat ?? null;
        const revenue = d.financials?.revenue ?? null;
        if (pat == null || revenue == null || revenue <= 0) {
          return {
            raw: null,
            resultText: "Pending",
            formula: "PAT ÷ Revenue × 100",
            calcText: "Revenue not yet entered",
          };
        }
        const margin = (pat / revenue) * 100;
        return {
          raw: margin,
          resultText: fmtPctSigned(margin),
          formula: "PAT ÷ Revenue × 100",
          calcText: `${fmtCr(pat)} ÷ ${fmtCr(revenue)} × 100`,
        };
      },
    },
    {
      key: "operatingMargin",
      name: "Operating Margin (EBIT)",
      weightInCat: 10,
      source: RHP_DERIVED,
      scored: true,
      direction: "higher-better",
      good: 15,
      bad: -10,
      nmPolicy: "exclude-redistribute",
      compute: (d) => {
        const ebit = d.financials?.ebit ?? null;
        const revenue = d.financials?.revenue ?? null;
        if (ebit == null || revenue == null || revenue <= 0) {
          return {
            raw: null,
            resultText: "Pending",
            formula: "EBIT ÷ Revenue × 100",
            calcText: "Revenue not yet entered",
          };
        }
        const margin = (ebit / revenue) * 100;
        return {
          raw: margin,
          resultText: fmtPctSigned(margin),
          formula: "EBIT ÷ Revenue × 100",
          calcText: `${fmtCr(ebit)} ÷ ${fmtCr(revenue)} × 100`,
        };
      },
    },
    {
      key: "roe",
      name: "RoE",
      weightInCat: 15,
      source: RHP_DERIVED,
      scored: true,
      direction: "higher-better",
      good: 20,
      bad: 5,
      nmPolicy: "zero",
      compute: (d) => {
        const pat = d.financials?.pat ?? null;
        const equity = d.financials?.equity ?? null;
        if (pat == null || equity == null || equity <= 0) {
          return {
            raw: null,
            resultText: "NM",
            formula: "PAT ÷ Shareholders’ Equity × 100",
            calcText: "Shareholders’ equity is zero, negative, or not yet entered",
            note: "Negative net worth — RoE is not meaningful and signals high financial distress on its own.",
          };
        }
        const roe = (pat / equity) * 100;
        return {
          raw: roe,
          resultText: fmtPctSigned(roe),
          formula: "PAT ÷ Shareholders’ Equity × 100",
          calcText: `${fmtCr(pat)} ÷ ${fmtCr(equity)} × 100`,
        };
      },
    },
    {
      key: "roce",
      name: "RoCE",
      weightInCat: 15,
      source: RHP_DERIVED,
      scored: true,
      direction: "higher-better",
      good: 20,
      bad: 5,
      nmPolicy: "zero",
      compute: (d) => {
        const ebit = d.financials?.ebit ?? null;
        const ce = d.financials?.capitalEmployed ?? null;
        if (ebit == null || ce == null || ce <= 0) {
          return {
            raw: null,
            resultText: "NM",
            formula: "EBIT ÷ Capital Employed × 100",
            calcText: "Capital employed is zero, negative, or not yet entered",
            note: "Capital employed is zero or negative — RoCE cannot be meaningfully computed.",
          };
        }
        const roce = (ebit / ce) * 100;
        return {
          raw: roce,
          resultText: fmtPctSigned(roce),
          formula: "EBIT ÷ Capital Employed × 100",
          calcText: `${fmtCr(ebit)} ÷ ${fmtCr(ce)} × 100`,
        };
      },
    },
    {
      key: "debtToEquity",
      name: "Debt-to-Equity",
      weightInCat: 10,
      source: RHP_FIN,
      scored: true,
      direction: "lower-better",
      good: 0.3,
      bad: 2.0,
      nmPolicy: "zero",
      compute: (d) => {
        const debt = d.financials?.debt ?? null;
        const equity = d.financials?.equity ?? null;
        if (debt == null || equity == null || equity <= 0) {
          return {
            raw: null,
            resultText: "NM",
            formula: "Total Debt ÷ Shareholders’ Equity",
            calcText: "Shareholders’ equity is zero, negative, or not yet entered",
            note: "Negative net worth — debt-to-equity is not meaningful; treat as high risk regardless of the nominal debt figure.",
          };
        }
        const de = debt / equity;
        return {
          raw: de,
          resultText: fmtX(de),
          formula: "Total Debt ÷ Shareholders’ Equity",
          calcText: `${fmtCr(debt)} ÷ ${fmtCr(equity)}`,
        };
      },
    },
    {
      key: "earningsQuality",
      name: "Earnings Quality (OCF ÷ PAT)",
      weightInCat: 5,
      source: RHP_CF,
      scored: true,
      direction: "higher-better",
      good: 1.2,
      bad: 0,
      nmPolicy: "zero",
      compute: (d) => {
        const ocf = d.financials?.ocf ?? null;
        const pat = d.financials?.pat ?? null;
        if (ocf == null || pat == null || pat <= 0) {
          return {
            raw: null,
            resultText: "NM",
            formula: "Operating Cash Flow ÷ PAT",
            calcText: pat != null ? `Latest-year PAT is ${fmtCr(pat)} (a loss)` : "PAT not yet entered",
            note: "PAT is negative in the latest year — OCF/PAT is not meaningful when profit itself is negative.",
          };
        }
        const ratio = ocf / pat;
        return {
          raw: ratio,
          resultText: fmtX(ratio),
          formula: "Operating Cash Flow ÷ PAT",
          calcText: `${fmtCr(ocf)} ÷ ${fmtCr(pat)}`,
          note: ratio < 1 ? "Below 1x — cash generated is running behind reported profit." : undefined,
        };
      },
    },
  ],
};

// ── Valuation Metrics ───────────────────────────────────────────────────────
const valuation: CategoryDef = {
  key: "valuation",
  name: "Valuation Metrics",
  weight: 23,
  scored: true,
  metrics: [
    {
      key: "peRatio",
      name: "P/E Ratio",
      weightInCat: 35,
      source: "Company RHP (financials) + issue price",
      scored: true,
      direction: "lower-better",
      good: 15,
      bad: 40,
      nmPolicy: "zero",
      compute: (d) => {
        const eps = d.financials?.dilutedEps ?? null;
        if (eps == null || eps <= 0) {
          return {
            raw: null,
            resultText: "NM",
            formula: "Issue Price ÷ Diluted EPS",
            calcText: eps != null ? `Diluted EPS is ₹${eps.toFixed(2)}` : "Diluted EPS not yet entered",
            note: "The company reported a loss in the latest full year, so dividing issue price by a negative EPS is not meaningful.",
          };
        }
        const pe = d.issuePrice / eps;
        return {
          raw: pe,
          resultText: fmtX(pe),
          formula: "Issue Price ÷ Diluted EPS",
          calcText: `₹${d.issuePrice} ÷ ₹${eps.toFixed(2)}`,
        };
      },
    },
    {
      key: "pbRatio",
      name: "P/B Ratio",
      weightInCat: 20,
      source: "Company RHP + issue price",
      scored: true,
      direction: "lower-better",
      good: 1.5,
      bad: 6,
      nmPolicy: "zero",
      compute: (d) => {
        const bvps = d.financials?.bookValuePerShare ?? null;
        if (bvps == null || bvps <= 0) {
          return {
            raw: null,
            resultText: "NM",
            formula: "Issue Price ÷ Book Value per Share",
            calcText: bvps != null ? `Book value per share is ₹${bvps.toFixed(2)}` : "Book value per share not yet entered",
            note: "Book value per share is zero or negative — P/B is not meaningful; treat as a high-risk signal on its own.",
          };
        }
        const pb = d.issuePrice / bvps;
        return {
          raw: pb,
          resultText: fmtX(pb),
          formula: "Issue Price ÷ Book Value per Share",
          calcText: `₹${d.issuePrice} ÷ ₹${bvps.toFixed(2)}`,
        };
      },
    },
    {
      key: "priceToSales",
      name: "Price / Sales",
      weightInCat: 15,
      source: RHP_DERIVED,
      scored: true,
      direction: "lower-better",
      good: 1,
      bad: 8,
      nmPolicy: "exclude-redistribute",
      compute: (d) => {
        const eps = d.financials?.dilutedEps ?? null;
        const pat = d.financials?.pat ?? null;
        const revenue = d.financials?.revenue ?? null;
        if (eps == null || eps === 0 || pat == null || revenue == null || revenue <= 0) {
          return {
            raw: null,
            resultText: "Pending",
            formula: "Market Cap ÷ Revenue (Market Cap ≈ Issue Price × PAT ÷ EPS)",
            calcText: "Needs diluted EPS, PAT and revenue to estimate share count",
          };
        }
        const shareCountCr = Math.abs(pat / eps);
        const marketCapCr = d.issuePrice * shareCountCr;
        const ps = marketCapCr / revenue;
        return {
          raw: ps,
          resultText: fmtX(ps),
          formula: "Market Cap ÷ Revenue (Market Cap ≈ Issue Price × PAT ÷ EPS)",
          calcText: `${fmtCr(marketCapCr)} ÷ ${fmtCr(revenue)}`,
        };
      },
    },
    {
      key: "premiumToPeerPe",
      name: "Premium to Peer Avg. P/E",
      weightInCat: 30,
      source: PEER_SOURCE,
      scored: true,
      direction: "lower-better",
      good: -30,
      bad: 50,
      nmPolicy: "exclude-redistribute",
      compute: (d) => {
        const eps = d.financials?.dilutedEps ?? null;
        const peerAvgPe = d.peerValuation?.peerAvgPe ?? null;
        if (eps == null || eps <= 0) {
          return {
            raw: null,
            resultText: "NM",
            formula: "(Company P/E − Peer Avg. P/E) ÷ Peer Avg. P/E × 100",
            calcText: "Cannot be computed — underlying P/E is NM",
            note: "Cascades from P/E — since P/E itself is NM, a premium/discount to the peer average can't be computed either.",
          };
        }
        if (peerAvgPe == null || peerAvgPe <= 0) {
          return {
            raw: null,
            resultText: "Pending",
            formula: "(Company P/E − Peer Avg. P/E) ÷ Peer Avg. P/E × 100",
            calcText: "Peer average P/E not yet fetched",
          };
        }
        const pe = d.issuePrice / eps;
        const premium = ((pe - peerAvgPe) / peerAvgPe) * 100;
        return {
          raw: premium,
          resultText: fmtPctSigned(premium),
          formula: "(Company P/E − Peer Avg. P/E) ÷ Peer Avg. P/E × 100",
          calcText: `${fmtX(pe)} vs. ${peerAvgPe.toFixed(1)}x peer average`,
        };
      },
    },
  ],
};

// ── Ownership & Use of Proceeds ─────────────────────────────────────────────
const ownership: CategoryDef = {
  key: "ownership",
  name: "Ownership & Use of Proceeds",
  weight: 15,
  scored: true,
  metrics: [
    {
      key: "promoterHoldingChange",
      name: "Promoter Holding Change",
      weightInCat: 45,
      source: RHP,
      scored: true,
      direction: "lower-better",
      good: 5,
      bad: 30,
      nmPolicy: "exclude-redistribute",
      compute: (d) => {
        const pre = d.financials?.promoterPre ?? null;
        const post = d.financials?.promoterPost ?? null;
        if (pre == null || post == null) {
          return {
            raw: null,
            resultText: "Pending",
            formula: "Pre-Issue Promoter % − Post-Issue Promoter %",
            calcText: "Not yet entered",
          };
        }
        const drop = pre - post;
        return {
          raw: drop,
          resultText: fmtPP(drop),
          formula: "Pre-Issue Promoter % − Post-Issue Promoter %",
          calcText: `${pre}% pre-issue − ${post}% post-issue`,
          note: drop > 30 ? "Drop exceeds the 30-percentage-point caution threshold — promoters are meaningfully diluting." : undefined,
        };
      },
    },
    {
      key: "freshVsOfs",
      name: "Objects of Issue: Fresh vs. OFS",
      weightInCat: 35,
      source: RHP_OBJECTS,
      scored: true,
      direction: "higher-better",
      good: 80,
      bad: 20,
      nmPolicy: "exclude-redistribute",
      compute: (d) => {
        const fresh = d.financials?.freshIssueCr ?? null;
        const ofs = d.financials?.ofsCr ?? null;
        const total = (fresh ?? 0) + (ofs ?? 0);
        if (fresh == null || ofs == null || total <= 0) {
          return {
            raw: null,
            resultText: "Pending",
            formula: "Fresh Issue Value ÷ Total Issue Size × 100 (OFS = 100 − Fresh%)",
            calcText: "Not yet entered",
          };
        }
        const freshPct = (fresh / total) * 100;
        return {
          raw: freshPct,
          resultText: `Fresh ${fmtPctPlain(freshPct)} / OFS ${fmtPctPlain(100 - freshPct)}`,
          formula: "Fresh Issue Value ÷ Total Issue Size × 100 (OFS = 100 − Fresh%)",
          calcText: `${fmtCr(fresh)} fresh + ${fmtCr(ofs)} OFS = ${fmtCr(total)} total`,
        };
      },
    },
    {
      key: "rptPercent",
      name: "Related-Party Transaction %",
      weightInCat: 20,
      source: RHP_RPT,
      scored: true,
      direction: "lower-better",
      good: 2,
      bad: 15,
      nmPolicy: "exclude-redistribute",
      compute: (d) => {
        const rpt = d.financials?.rpt ?? null;
        const revenue = d.financials?.revenue ?? null;
        if (rpt == null || revenue == null || revenue <= 0) {
          return {
            raw: null,
            resultText: "Pending",
            formula: "RPT Value ÷ Total Revenue × 100",
            calcText: "Not yet entered",
          };
        }
        const pct = (rpt / revenue) * 100;
        return {
          raw: pct,
          resultText: fmtPctPlain(pct),
          formula: "RPT Value ÷ Total Revenue × 100",
          calcText: `${fmtCr(rpt)} ÷ ${fmtCr(revenue)} × 100`,
        };
      },
    },
  ],
};

// ── Demand & Sentiment Indicators ───────────────────────────────────────────
// NSE/BSE subscription data was dropped from scoring (Akamai-protected, no
// verified stable API — see the build plan's Phase 6 spike). This category
// is GMP-only now, at a reduced weight (see below) since a single
// unofficial, volatile figure shouldn't carry as much weight as a blended
// demand signal would have.
const demand: CategoryDef = {
  key: "demand",
  name: "Demand & Sentiment Indicators",
  weight: 8,
  scored: true,
  metrics: [
    {
      key: "gmpPercent",
      name: "GMP %",
      weightInCat: 100,
      source: GMP_SOURCE,
      scored: true,
      direction: "higher-better",
      good: 30,
      bad: -10,
      nmPolicy: "exclude-redistribute",
      compute: (d) => {
        const gmp = d.gmp?.gmpValue ?? null;
        if (gmp == null) {
          return {
            raw: null,
            resultText: "Pending",
            formula: "(GMP ÷ Issue Price) × 100",
            calcText: "Not fetched yet",
          };
        }
        const pct = (gmp / d.issuePrice) * 100;
        return {
          raw: pct,
          resultText: fmtPctSigned(pct),
          formula: "(GMP ÷ Issue Price) × 100",
          calcText: `₹${gmp} GMP ÷ ₹${d.issuePrice} issue price × 100`,
          note: gmp < 0 ? "Negative GMP — the grey market is pricing this stock to list below its issue price." : undefined,
        };
      },
    },
  ],
};

// ── Risk & Governance ────────────────────────────────────────────────────────
const risk: CategoryDef = {
  key: "risk",
  name: "Risk & Governance",
  weight: 10,
  scored: true,
  metrics: [
    {
      key: "contingentLiabilityRatio",
      name: "Contingent Liability Ratio",
      weightInCat: 40,
      source: RHP_CONTINGENT,
      scored: true,
      direction: "lower-better",
      good: 10,
      bad: 50,
      nmPolicy: "zero",
      compute: (d) => {
        const cl = d.financials?.contingentLiabilities ?? null;
        const nw = d.financials?.netWorth ?? null;
        if (cl == null || nw == null || nw <= 0) {
          return {
            raw: null,
            resultText: "NM",
            formula: "Contingent Liabilities ÷ Net Worth × 100",
            calcText: "Net worth is zero, negative, or not yet entered",
            note: "Net worth is zero or negative — the ratio is not meaningful.",
          };
        }
        const pct = (cl / nw) * 100;
        return {
          raw: pct,
          resultText: fmtPctPlain(pct),
          formula: "Contingent Liabilities ÷ Net Worth × 100",
          calcText: `${fmtCr(cl)} ÷ ${fmtCr(nw)} × 100`,
        };
      },
    },
    {
      key: "promoterPledge",
      name: "Promoter Pledge %",
      weightInCat: 35,
      source: RHP_PROMOTER,
      scored: true,
      direction: "lower-better",
      good: 0,
      bad: 25,
      nmPolicy: "exclude-redistribute",
      compute: (d) => {
        const pledged = d.financials?.pledgedShares ?? null;
        const total = d.financials?.totalPromoterShares ?? null;
        if (pledged == null || total == null || total <= 0) {
          return {
            raw: null,
            resultText: "NM",
            formula: "Pledged Promoter Shares ÷ Total Promoter Shareholding × 100",
            calcText: "No promoter shareholding on record",
            note: "No promoter shareholding on record — the denominator is zero, so the ratio can't be computed.",
          };
        }
        const pct = (pledged / total) * 100;
        return {
          raw: pct,
          resultText: fmtPctPlain(pct),
          formula: "Pledged Promoter Shares ÷ Total Promoter Shareholding × 100",
          calcText: `${fmt0(pledged)} ÷ ${fmt0(total)} shares × 100`,
        };
      },
    },
    {
      key: "auditorChangeFlag",
      name: "Auditor Change Flag",
      weightInCat: 25,
      source: RHP_AUDITOR,
      scored: true,
      direction: "lower-better",
      good: 0,
      bad: 2,
      nmPolicy: "exclude-redistribute",
      compute: (d) => {
        const n = d.financials?.auditorChangesIn3y ?? null;
        if (n == null) {
          return {
            raw: null,
            resultText: "Pending",
            formula: "Count of Statutory Auditor Changes in Last 3 Years",
            calcText: "Not yet entered",
          };
        }
        return {
          raw: n,
          resultText: `${n} change${n === 1 ? "" : "s"} in 3 years`,
          formula: "Count of Statutory Auditor Changes in Last 3 Years",
          calcText: `${n} change(s) disclosed in the RHP’s auditor history`,
          note: n >= 2 ? "Multiple changes in a short window — worth checking the RHP for the stated reason." : undefined,
        };
      },
    },
  ],
};

// ── Post-Listing Monitoring ──────────────────────────────────────────────────
const postlisting: CategoryDef = {
  key: "postlisting",
  name: "Post-Listing Monitoring",
  weight: 5,
  scored: true,
  metrics: [
    {
      key: "lockInCountdown",
      name: "Lock-in Countdown",
      weightInCat: 40,
      source: RHP_LOCKIN,
      scored: true,
      direction: "higher-better",
      good: 90,
      bad: 30,
      nmPolicy: "exclude-redistribute",
      compute: (d) => {
        const days = d.financials?.lockInDays ?? null;
        if (days == null) {
          return {
            raw: null,
            resultText: "Pending",
            formula: "Anchor Lock-in Expiry Date − Listing Date",
            calcText: "Not yet entered",
          };
        }
        return {
          raw: days,
          resultText: `${days} days${days > 30 ? " (extended)" : " (SEBI minimum)"}`,
          formula: "Anchor Lock-in Expiry Date − Listing Date",
          calcText: `${days}-day anchor lock-in from listing`,
        };
      },
    },
    {
      key: "anchorSellDown",
      name: "Anchor Sell-Down %",
      weightInCat: 30,
      source: BULK_DEAL,
      scored: true,
      direction: "lower-better",
      good: 10,
      bad: 60,
      nmPolicy: "exclude-redistribute",
      compute: () => ({
        raw: null,
        resultText: "Pending",
        formula: "Anchor Shares Sold Post-Lock-in ÷ Anchor Shares Held at Listing × 100",
        calcText: "Not measurable until the anchor lock-in expires",
        note: "No post-listing trading data yet — becomes measurable once the lock-in expires.",
      }),
    },
    {
      key: "promoterSellDown",
      name: "Promoter Sell-Down %",
      weightInCat: 30,
      source: BULK_DEAL,
      scored: true,
      direction: "lower-better",
      good: 5,
      bad: 40,
      nmPolicy: "exclude-redistribute",
      compute: () => ({
        raw: null,
        resultText: "Pending",
        formula: "Promoter Shares Sold (6mo) ÷ Promoter Shares Held at Listing × 100",
        calcText: "Not measurable until 6 months after listing",
        note: "No post-listing window has occurred yet for this IPO.",
      }),
    },
  ],
};

export const CATEGORY_ORDER: CategoryDef[] = [biz, financial, valuation, ownership, demand, risk, postlisting];
