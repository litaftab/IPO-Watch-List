import { describe, expect, it } from "vitest";
import { computeComposite } from "./compute-score";
import type { IpoInputData } from "./types";

const baseFinancials: IpoInputData["financials"] = {
  dilutedEps: 20,
  bookValuePerShare: 100,
  revenueY0: 400,
  revenueY3: 800,
  patY0: 40,
  patY3: 90,
  debt: 100,
  equity: 500,
  ebit: 150,
  capitalEmployed: 600,
  ocf: 100,
  pat: 90,
  revenue: 800,
  netWorth: 500,
  rpt: 10,
  promoterPre: 70,
  promoterPost: 62,
  freshIssueCr: 600,
  ofsCr: 100,
  lockInDays: 90,
  pledgedShares: 0,
  totalPromoterShares: 100_000_000,
  auditorChangesIn3y: 0,
  contingentLiabilities: 30,
};

const fullyLiveData: IpoInputData = {
  sector: "Test Sector",
  businessDescription: "A test company that does test things.",
  listingType: "mainboard",
  issuePrice: 300,
  financials: baseFinancials,
  gmp: { gmpValue: 60, fetchedAt: new Date().toISOString(), source: "live" },
  peerValuation: { sectorMedianPe: 25, peerAvgPe: 26, sectorPe: 25, niftyPe: 22, fetchedAt: new Date().toISOString(), source: "live" },
};

describe("computeComposite", () => {
  it("scores a fully-populated, healthy IPO across all 6 scorable categories", () => {
    const result = computeComposite(fullyLiveData);
    expect(result.categoriesTotal).toBe(6); // Business & Industry is informational-only, never scored
    expect(result.categoriesScored).toBe(6);
    expect(result.composite).not.toBeNull();
    expect(result.composite!).toBeGreaterThan(70); // healthy fixture should land in the "good" band
    expect(result.band).toBe("good");

    const biz = result.categories.find((c) => c.key === "biz")!;
    expect(biz.scored).toBe(false);
    expect(biz.score).toBeNull();
  });

  it("clamps a distressed metric to 0 via nmPolicy 'zero' rather than excluding it", () => {
    const distressed: IpoInputData = {
      ...fullyLiveData,
      financials: { ...baseFinancials, equity: -50 }, // negative net worth
    };
    const result = computeComposite(distressed);
    const financial = result.categories.find((c) => c.key === "financial")!;
    const roe = financial.metrics.find((m) => m.key === "roe")!;
    const de = financial.metrics.find((m) => m.key === "debtToEquity")!;

    expect(roe.raw).toBeNull();
    expect(roe.subScore).toBe(0); // zero-policy: NM IS the red flag, not a gap
    expect(roe.band).toBe("pending"); // display still shows NM/grey even though it scores 0
    expect(de.subScore).toBe(0);
    expect(financial.complete).toBe(true); // zero-policy metrics always "complete" the category
  });

  it("excludes a structurally-NM metric and redistributes its weight (exclude-redistribute)", () => {
    const tooYoung: IpoInputData = {
      ...fullyLiveData,
      financials: { ...baseFinancials, revenueY0: 0 }, // can't compute a 3yr CAGR
    };
    const result = computeComposite(tooYoung);
    const financial = result.categories.find((c) => c.key === "financial")!;
    const revenueCagr = financial.metrics.find((m) => m.key === "revenueCagr3y")!;

    expect(revenueCagr.raw).toBeNull();
    expect(revenueCagr.subScore).toBeNull();
    expect(financial.complete).toBe(false); // one metric missing, but category still scores
    expect(financial.score).not.toBeNull(); // remaining metrics' weight was redistributed
  });

  it("marks a category with zero usable metrics as unscored and excludes it from the composite", () => {
    const preBidWindow: IpoInputData = {
      ...fullyLiveData,
      gmp: null, // demand is GMP-only now, so this alone empties the category
    };
    const result = computeComposite(preBidWindow);
    const demand = result.categories.find((c) => c.key === "demand")!;

    expect(demand.score).toBeNull();
    expect(demand.complete).toBe(false);
    expect(result.categoriesTotal).toBe(6);
    expect(result.categoriesScored).toBe(5); // demand dropped out; composite renormalizes over the other 5
    expect(result.composite).not.toBeNull();
  });

  it("weights within every category sum to 100", async () => {
    const { CATEGORY_ORDER } = await import("./definitions");
    for (const cat of CATEGORY_ORDER) {
      const sum = cat.metrics.reduce((s, m) => s + m.weightInCat, 0);
      expect(sum, `${cat.name} weightInCat should sum to 100`).toBe(100);
    }
    const overallSum = CATEGORY_ORDER.reduce((s, c) => s + c.weight, 0);
    expect(overallSum).toBe(100);
  });
});
