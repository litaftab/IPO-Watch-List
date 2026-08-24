import { describe, expect, it } from "vitest";
import { parseGmpHtml } from "./gmp-source";

// Trimmed fixture mirroring chanakyanipothi.com/ipo-gmp-today/'s actual markup
// shape as of this build: a table with a 3-row header (all cells wrapped in
// <strong>) followed by data rows of [name-link, gmp, offer, est-listing, gain%, hotness].
const FIXTURE_HTML = `
<html><body>
<table style="height: 271px;" width="447">
<tbody>
<tr><td><strong>IPO</strong></td><td><strong>GMP</strong></td><td><strong>Est. Gain</strong></td></tr>
<tr><td><a href="#">Tempsen Instruments</a></td><td>310</td><td>103.33%</td></tr>
</tbody>
</table>
<table style="height: 937px;" width="542">
<tbody>
<tr><td rowspan="3"><strong>IPO</strong></td><td rowspan="2"><strong>GMP</strong></td><td><strong>Offer</strong></td><td><strong>Est.</strong></td><td><strong>Exp.</strong></td><td rowspan="3"><strong>Hotness</strong></td></tr>
<tr><td><strong>Price</strong></td><td><strong>Listing Price</strong></td><td><strong>Gain</strong></td></tr>
<tr><td><strong>(Rs.)</strong></td><td><strong>(Rs.)</strong></td><td><strong>(Rs.)</strong></td><td><strong>(%)</strong></td></tr>
<tr><td><a href="https://example.com/rays-of-belief-ipo-review/">Rays of Belief</a></td><td>0</td><td>239</td><td>239</td><td>0</td><td>Neutral</td></tr>
<tr><td><a href="https://example.com/symbiotec-pharmalab-ipo/">Symbiotec</a></td><td>388</td><td>988</td><td>1376</td><td>39.27</td><td>Very Hot</td></tr>
</tbody>
</table>
</body></html>
`;

describe("parseGmpHtml", () => {
  it("picks the comprehensive table (with Offer/Listing Price columns), not the top-picks widget", () => {
    const rows = parseGmpHtml(FIXTURE_HTML);
    const names = rows.map((r) => r.name);
    expect(names).toEqual(["Rays of Belief", "Symbiotec"]);
  });

  it("extracts GMP and offer price as numbers", () => {
    const rows = parseGmpHtml(FIXTURE_HTML);
    const symbiotec = rows.find((r) => r.name === "Symbiotec")!;
    expect(symbiotec.gmpValue).toBe(388);
    expect(symbiotec.offerPrice).toBe(988);
    expect(symbiotec.estListingPrice).toBe(1376);
    expect(symbiotec.estGainPct).toBe(39.27);
  });

  it("returns an empty array (not a throw) when the markup doesn't match", () => {
    expect(parseGmpHtml("<html><body>no tables here</body></html>")).toEqual([]);
  });
});
