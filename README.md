# IPO Watchlist

A personal IPO screening dashboard — 7 weighted categories: Business & Industry
(8%, informational only), Financial Health (31%), Valuation (23%), Ownership &
Use of Proceeds (15%), Demand & Sentiment / GMP (8%), Risk & Governance (10%),
Post-Listing Monitoring (5%) — scored from RHP-sourced financials plus live
GMP data. Built with Next.js + Supabase, deployed on Vercel. No login — the
unlisted URL is the access boundary.

See `/Users/aftabmanzoor/.claude/plans/dynamic-moseying-riddle.md` for the full build plan.

## Setup

1. **Create a Supabase project** (or use an existing one) at supabase.com.
2. **Run the schema**: open the project's SQL Editor and run `supabase/schema.sql`,
   then optionally `supabase/seed.sql` for 6 sample IPOs to test against.
3. **Env vars**: copy `.env.local.example` to `.env.local` and fill in:
   - `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` — Project Settings → API. Use
     the **service role** key, not `anon` — this app never ships a Supabase
     client to the browser, everything goes through server code.
   - `CRON_SECRET` — any random string (`openssl rand -hex 32`); checked by
     `/api/cron/fetch-gmp`, which Vercel Cron calls with this as a bearer token.
4. `npm install && npm run dev` — http://localhost:3000

## Commands

- `npm run dev` — local dev server
- `npm run build` — production build (also runs the TypeScript check)
- `npm test` — scoring-engine + GMP-parser unit tests
- `npx eslint .` — lint

## Project structure

- `src/lib/metrics/` — the scoring engine. `definitions.ts` holds all 7
  categories and ~24 metrics (formula, calculation text, rubric thresholds);
  `compute-score.ts` is the generic scorer (pure functions, no I/O — see its
  tests for the NM/zero vs. exclude-redistribute behavior).
- `src/lib/data/` — Supabase reads (`ipos.ts`) and writes (`mutations.ts`,
  Server Actions backing the forms).
- `src/lib/supabase/server-client.ts` — the **only** place Supabase is
  touched; server-only, service-role key, never imported from a Client
  Component.
- `src/lib/fetchers/` — the GMP live fetcher: `gmp-source.ts` (fetch + parse
  chanakyanipothi.com), `match-ipo-name.ts` (loose name matching against our
  `ipos` table).
- `src/app/` — `/` (watchlist grid), `/ipo/[id]` (drilldown), `/ipo/new` and
  `/ipo/[id]/edit` (manual entry), `/api/cron/fetch-gmp` (the live fetcher,
  wired to run daily via `vercel.json`).
- `supabase/schema.sql`, `supabase/seed.sql` — run these in the Supabase SQL
  editor; there's no migration tool wired up yet.

## Status

Done: scaffold, design tokens (ported from the mockup), schema, scoring
engine (tested), manual-entry forms, watchlist + drilldown UI, manual
override panel for GMP/peer-valuation, GMP live fetcher (tested against the
real source and the real database).

Not built: NSE/BSE subscription and live peer-valuation fetchers — dropped
from scoring (subscription: Akamai-protected with no verified stable API;
peer valuation: no clean automatic "which peers" mapping). Both remain
manual-entry-only. Demand & Sentiment is GMP-only as a result, at a reduced
8% weight rather than the original 15% — a single unofficial, volatile
number shouldn't carry the weight a blended demand signal would have. The
freed weight moved to Financial Health (27%→31%) and Valuation (20%→23%).

Not yet done: Vercel deployment itself.
