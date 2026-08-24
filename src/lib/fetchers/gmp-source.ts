import * as cheerio from "cheerio";

export const GMP_SOURCE_URL = "https://chanakyanipothi.com/ipo-gmp-today/";

export interface ScrapedGmpRow {
  name: string;
  gmpValue: number;
  offerPrice: number | null;
  estListingPrice: number | null;
  estGainPct: number | null;
}

/**
 * Parses the "IPO / GMP / Offer / Est. Listing Price / Est. Gain / Hotness"
 * table on chanakyanipothi.com. The table is hand-edited daily (not a
 * generated report), so this is inherently a bit fragile — if the site's
 * markup changes, this returns [] rather than throwing, and the caller logs
 * that as a zero-row fetch rather than a hard failure.
 */
export function parseGmpHtml(html: string): ScrapedGmpRow[] {
  const $ = cheerio.load(html);
  const rows: ScrapedGmpRow[] = [];

  $("table").each((_, table) => {
    const headerText = $(table).find("strong").map((__, el) => $(el).text().trim().toLowerCase()).get().join(" ");
    const looksRight = headerText.includes("ipo") && headerText.includes("gmp") && headerText.includes("offer");
    if (!looksRight) return;

    $(table)
      .find("tr")
      .each((__, tr) => {
        const cells = $(tr).find("td");
        if (cells.length < 5) return;

        const firstCell = cells.eq(0);
        if (firstCell.find("strong").length > 0) return; // header row

        const name = (firstCell.find("a").first().text() || firstCell.text()).trim();
        if (!name) return;

        const num = (i: number) => {
          const text = cells.eq(i).text().trim().replace(/,/g, "");
          const n = parseFloat(text);
          return Number.isFinite(n) ? n : null;
        };

        const gmpValue = num(1);
        if (gmpValue == null) return;

        rows.push({
          name,
          gmpValue,
          offerPrice: num(2),
          estListingPrice: num(3),
          estGainPct: num(4),
        });
      });

    return false; // stop after the first matching table — it's the comprehensive one
  });

  return rows;
}

export async function fetchGmpRows(): Promise<ScrapedGmpRow[]> {
  const res = await fetch(GMP_SOURCE_URL, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; ipo-watchlist-personal-tool/1.0)" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`GMP source returned HTTP ${res.status}`);
  const html = await res.text();
  return parseGmpHtml(html);
}
