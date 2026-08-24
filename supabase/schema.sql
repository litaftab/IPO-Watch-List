-- IPO Watchlist schema
-- Run this once in the Supabase project's SQL editor (Project > SQL Editor > New query),
-- or via `supabase db push` if you're using the Supabase CLI.

create extension if not exists "pgcrypto";

-- Keeps updated_at current on every row update.
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- ─────────────────────────────────────────────────────────────
-- ipos — one row per IPO, the static deal info
-- ─────────────────────────────────────────────────────────────
create table ipos (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sector text not null,
  business_description text,
  listing_type text not null check (listing_type in ('mainboard', 'sme')),
  price_band_low numeric not null,
  price_band_high numeric not null,
  issue_open_date date not null,
  issue_close_date date not null,
  listing_date date,
  status text not null default 'upcoming' check (status in ('upcoming', 'open', 'closed', 'listed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger ipos_set_updated_at
  before update on ipos
  for each row execute function set_updated_at();

alter table ipos enable row level security;

-- ─────────────────────────────────────────────────────────────
-- ipo_financials — one row per IPO, manually entered from the RHP
-- ─────────────────────────────────────────────────────────────
create table ipo_financials (
  ipo_id uuid primary key references ipos(id) on delete cascade,

  diluted_eps numeric,
  book_value_per_share numeric,

  revenue_y0 numeric,
  revenue_y3 numeric,
  pat_y0 numeric,
  pat_y3 numeric,

  debt numeric,
  equity numeric,
  ebit numeric,
  capital_employed numeric,
  ocf numeric,
  pat numeric,
  revenue numeric,
  net_worth numeric,
  rpt numeric,

  promoter_pre numeric,
  promoter_post numeric,
  fresh_issue_cr numeric,
  ofs_cr numeric,
  lock_in_days integer,

  pledged_shares numeric,
  total_promoter_shares numeric,
  auditor_changes_in_3y integer,
  contingent_liabilities numeric,

  updated_at timestamptz not null default now(),
  updated_by text
);

create trigger ipo_financials_set_updated_at
  before update on ipo_financials
  for each row execute function set_updated_at();

alter table ipo_financials enable row level security;

-- ─────────────────────────────────────────────────────────────
-- ipo_subscription_snapshots — append-only, one row per fetch/entry
-- ─────────────────────────────────────────────────────────────
create table ipo_subscription_snapshots (
  id uuid primary key default gen_random_uuid(),
  ipo_id uuid not null references ipos(id) on delete cascade,
  fetched_at timestamptz not null default now(),
  qib_bid numeric,
  qib_reserved numeric,
  nii_bid numeric,
  nii_reserved numeric,
  rii_bid numeric,
  rii_reserved numeric,
  source text not null check (source in ('live', 'manual'))
);

create index ipo_subscription_snapshots_ipo_id_fetched_at_idx
  on ipo_subscription_snapshots (ipo_id, fetched_at desc);

alter table ipo_subscription_snapshots enable row level security;

-- ─────────────────────────────────────────────────────────────
-- ipo_gmp_snapshots — append-only, one row per fetch/entry
-- ─────────────────────────────────────────────────────────────
create table ipo_gmp_snapshots (
  id uuid primary key default gen_random_uuid(),
  ipo_id uuid not null references ipos(id) on delete cascade,
  fetched_at timestamptz not null default now(),
  gmp_value numeric,
  source text not null check (source in ('live', 'manual'))
);

create index ipo_gmp_snapshots_ipo_id_fetched_at_idx
  on ipo_gmp_snapshots (ipo_id, fetched_at desc);

alter table ipo_gmp_snapshots enable row level security;

-- ─────────────────────────────────────────────────────────────
-- ipo_peer_valuation — one row per IPO, overwritten on each refresh
-- ─────────────────────────────────────────────────────────────
create table ipo_peer_valuation (
  ipo_id uuid primary key references ipos(id) on delete cascade,
  sector_median_pe numeric,
  peer_avg_pe numeric,
  sector_pe numeric,
  nifty_pe numeric,
  fetched_at timestamptz,
  source text check (source in ('live', 'manual'))
);

alter table ipo_peer_valuation enable row level security;

-- ─────────────────────────────────────────────────────────────
-- fetch_log — every live-fetcher run, success or failure
-- ─────────────────────────────────────────────────────────────
create table fetch_log (
  id uuid primary key default gen_random_uuid(),
  ipo_id uuid references ipos(id) on delete cascade,
  source text not null check (source in ('nse_subscription', 'gmp', 'peer_valuation')),
  status text not null check (status in ('success', 'error')),
  message text,
  raw_payload jsonb,
  duration_ms integer,
  fetched_at timestamptz not null default now()
);

create index fetch_log_ipo_id_fetched_at_idx
  on fetch_log (ipo_id, fetched_at desc);

alter table fetch_log enable row level security;

-- No policies are created on any table above, on purpose: RLS is enabled
-- with a default-deny posture. The app never uses the Supabase anon key —
-- every read and write goes through server-side Next.js code using the
-- service-role key, which bypasses RLS by design. This is defense-in-depth
-- in case the anon key is ever accidentally exposed later (e.g. a future
-- refactor that ships a Supabase client to the browser).
