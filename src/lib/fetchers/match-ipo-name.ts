const STOPWORDS = new Set(["ipo", "ltd", "limited", "pvt", "private", "the", "and", "co"]);

function normalizeTokens(name: string): Set<string> {
  return new Set(
    name
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length > 0 && !STOPWORDS.has(t))
  );
}

/**
 * Loose name matching for third-party sources that abbreviate company names
 * (e.g. a GMP site listing "Symbiotec" against our RHP name "Symbiotec
 * Pharmalab Ltd"). Matches when every token of the shorter name appears in
 * the longer one — deliberately permissive since a false negative (missed
 * match, falls back to Pending) is much cheaper than a false positive
 * (wrong company's data written to the wrong row).
 */
export function namesLooselyMatch(a: string, b: string): boolean {
  const tokensA = normalizeTokens(a);
  const tokensB = normalizeTokens(b);
  if (tokensA.size === 0 || tokensB.size === 0) return false;

  const [shorter, longer] = tokensA.size <= tokensB.size ? [tokensA, tokensB] : [tokensB, tokensA];
  for (const token of shorter) {
    if (!longer.has(token)) return false;
  }
  return true;
}

export function findBestNameMatch<T extends { name: string }>(target: string, candidates: T[]): T | null {
  for (const candidate of candidates) {
    if (namesLooselyMatch(target, candidate.name)) return candidate;
  }
  return null;
}
