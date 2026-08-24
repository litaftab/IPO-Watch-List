import type { Band } from "./types";

export const CATEGORY_ABBR: Record<string, string> = {
  biz: "BIZ",
  financial: "FIN",
  valuation: "VAL",
  ownership: "OWN",
  demand: "DEM",
  risk: "RISK",
  postlisting: "POST",
};

export function bandTextClass(band: Band | null): string {
  switch (band) {
    case "good":
      return "text-good";
    case "caution":
      return "text-caution";
    case "weak":
      return "text-weak";
    default:
      return "text-pending";
  }
}

export function bandChipClasses(band: Band | null): string {
  switch (band) {
    case "good":
      return "bg-good/15 border-good/40 text-good";
    case "caution":
      return "bg-caution/15 border-caution/40 text-caution";
    case "weak":
      return "bg-weak/15 border-weak/40 text-weak";
    default:
      return "bg-pending/15 border-pending/40 text-pending";
  }
}

export function bandRingColorVar(band: Band | null): string {
  switch (band) {
    case "good":
      return "var(--color-good)";
    case "caution":
      return "var(--color-caution)";
    case "weak":
      return "var(--color-weak)";
    default:
      return "var(--color-pending)";
  }
}

export function bandLabel(band: Band | null): string {
  switch (band) {
    case "good":
      return "HEALTHY";
    case "caution":
      return "CAUTION";
    case "weak":
      return "WEAK";
    default:
      return "PENDING";
  }
}
