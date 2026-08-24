import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server-client";
import { fetchGmpRows, GMP_SOURCE_URL } from "@/lib/fetchers/gmp-source";
import { findBestNameMatch } from "@/lib/fetchers/match-ipo-name";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return req.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseServerClient();
  const startedAt = Date.now();

  const { data: ipos, error: iposError } = await supabase
    .from("ipos")
    .select("id, name")
    .neq("status", "listed");
  if (iposError) {
    return NextResponse.json({ error: iposError.message }, { status: 500 });
  }

  let scraped: Awaited<ReturnType<typeof fetchGmpRows>>;
  try {
    scraped = await fetchGmpRows();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await supabase.from("fetch_log").insert({
      ipo_id: null,
      source: "gmp",
      status: "error",
      message,
      duration_ms: Date.now() - startedAt,
    });
    return NextResponse.json({ error: message }, { status: 502 });
  }

  await supabase.from("fetch_log").insert({
    ipo_id: null,
    source: "gmp",
    status: "success",
    message: `Fetched ${scraped.length} rows from ${GMP_SOURCE_URL}`,
    raw_payload: { rowsFound: scraped.length },
    duration_ms: Date.now() - startedAt,
  });

  let matched = 0;
  let unmatched = 0;

  for (const ipo of ipos ?? []) {
    const rowStart = Date.now();
    const match = findBestNameMatch(ipo.name, scraped);

    if (!match) {
      unmatched++;
      await supabase.from("fetch_log").insert({
        ipo_id: ipo.id,
        source: "gmp",
        status: "success",
        message: "No matching row found in this fetch — company not currently listed on the GMP source, or name didn't match.",
        duration_ms: Date.now() - rowStart,
      });
      continue;
    }

    const { error: insertError } = await supabase.from("ipo_gmp_snapshots").insert({
      ipo_id: ipo.id,
      gmp_value: match.gmpValue,
      source: "live",
    });

    if (insertError) {
      await supabase.from("fetch_log").insert({
        ipo_id: ipo.id,
        source: "gmp",
        status: "error",
        message: insertError.message,
        raw_payload: match,
        duration_ms: Date.now() - rowStart,
      });
      continue;
    }

    matched++;
    await supabase.from("fetch_log").insert({
      ipo_id: ipo.id,
      source: "gmp",
      status: "success",
      message: `Matched "${match.name}" — GMP ₹${match.gmpValue}`,
      raw_payload: match,
      duration_ms: Date.now() - rowStart,
    });
  }

  return NextResponse.json({
    rowsScraped: scraped.length,
    iposChecked: ipos?.length ?? 0,
    matched,
    unmatched,
    durationMs: Date.now() - startedAt,
  });
}
