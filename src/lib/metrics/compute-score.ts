import { CATEGORY_ORDER, type MetricDef } from "./definitions";
import type { Band, CategoryResult, CompositeResult, IpoInputData, MetricResult } from "./types";

function bandFromScore(score: number): Band {
  if (score >= 70) return "good";
  if (score >= 40) return "caution";
  return "weak";
}

/** Direction-aware clamped linear interpolation: raw value -> 0-100. */
function interpolate(raw: number, def: MetricDef): number {
  const { direction, good, bad } = def;
  if (good == null || bad == null || direction == null) return 50;
  const t = direction === "higher-better" ? (raw - bad) / (good - bad) : (bad - raw) / (bad - good);
  return Math.max(0, Math.min(100, t * 100));
}

function scoreOneMetric(def: MetricDef, data: IpoInputData): MetricResult {
  const computed = def.compute(data);

  if (!def.scored) {
    return {
      ...computed,
      key: def.key,
      name: def.name,
      weightInCat: def.weightInCat,
      subScore: null,
      band: "pending",
      source: def.source,
      scored: false,
    };
  }

  if (computed.raw == null) {
    const subScore = def.nmPolicy === "zero" ? 0 : null;
    return {
      ...computed,
      key: def.key,
      name: def.name,
      weightInCat: def.weightInCat,
      subScore,
      band: "pending",
      source: def.source,
      scored: true,
    };
  }

  const subScore = interpolate(computed.raw, def);
  return {
    ...computed,
    key: def.key,
    name: def.name,
    weightInCat: def.weightInCat,
    subScore,
    band: bandFromScore(subScore),
    source: def.source,
    scored: true,
  };
}

function scoreCategory(catDef: (typeof CATEGORY_ORDER)[number], data: IpoInputData): CategoryResult {
  const metrics = catDef.metrics.map((m) => scoreOneMetric(m, data));

  if (!catDef.scored) {
    return {
      key: catDef.key,
      name: catDef.name,
      weight: catDef.weight,
      scored: false,
      complete: false,
      score: null,
      band: null,
      metrics,
    };
  }

  const scored = metrics.filter((m) => m.scored);
  const usable = scored.filter((m) => m.subScore != null);
  const complete = usable.length === scored.length && scored.length > 0;

  if (usable.length === 0) {
    return {
      key: catDef.key,
      name: catDef.name,
      weight: catDef.weight,
      scored: true,
      complete: false,
      score: null,
      band: null,
      metrics,
    };
  }

  const totalWeight = usable.reduce((s, m) => s + m.weightInCat, 0);
  const weighted = usable.reduce((s, m) => s + m.subScore! * (m.weightInCat / totalWeight), 0);

  return {
    key: catDef.key,
    name: catDef.name,
    weight: catDef.weight,
    scored: true,
    complete,
    score: weighted,
    band: bandFromScore(weighted),
    metrics,
  };
}

export function computeComposite(data: IpoInputData): CompositeResult {
  const categories = CATEGORY_ORDER.map((c) => scoreCategory(c, data));

  const scorable = categories.filter((c) => c.scored);
  const contributing = scorable.filter((c) => c.score != null);

  if (contributing.length === 0) {
    return {
      composite: null,
      band: null,
      categoriesScored: 0,
      categoriesTotal: scorable.length,
      categories,
    };
  }

  const totalWeight = contributing.reduce((s, c) => s + c.weight, 0);
  const composite = contributing.reduce((s, c) => s + c.score! * (c.weight / totalWeight), 0);

  return {
    composite,
    band: bandFromScore(composite),
    categoriesScored: contributing.length,
    categoriesTotal: scorable.length,
    categories,
  };
}
