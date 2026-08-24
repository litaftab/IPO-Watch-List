-- Seed data — the 6 sample companies from the IPO Watchlist mockup, so you have
-- known-answer test data once the schema is in place. Safe to run once after
-- schema.sql; re-running will create duplicate rows (names aren't unique-constrained).
-- All financial figures are illustrative, ported from the design mockup.

-- ── Aravali Specialty Chemicals — expect a "healthy" composite ─────────────
with new_ipo as (
  insert into ipos (name, sector, listing_type, price_band_low, price_band_high, issue_open_date, issue_close_date, status)
  values ('Aravali Specialty Chemicals', 'Specialty Chemicals', 'mainboard', 740, 780, '2026-08-25', '2026-08-27', 'open')
  returning id
)
insert into ipo_financials (ipo_id, diluted_eps, book_value_per_share, revenue_y0, revenue_y3, pat_y0, pat_y3, debt, equity, ebit, capital_employed, ocf, pat, revenue, net_worth, rpt, promoter_pre, promoter_post, fresh_issue_cr, ofs_cr, lock_in_days, pledged_shares, total_promoter_shares, auditor_changes_in_3y, contingent_liabilities, updated_by)
select id, 24.5, 145, 1450, 2380, 140, 268, 320, 1450, 410, 1770, 310, 268, 2380, 1450, 55, 72, 68, 900, 300, 90, 0, 288000000, 0, 95, 'seed'
from new_ipo;

insert into ipo_subscription_snapshots (ipo_id, qib_bid, qib_reserved, nii_bid, nii_reserved, rii_bid, rii_reserved, source)
select id, 45000000, 3000000, 9600000, 1200000, 5400000, 1800000, 'manual' from ipos where name = 'Aravali Specialty Chemicals';

insert into ipo_gmp_snapshots (ipo_id, gmp_value, source)
select id, 145, 'manual' from ipos where name = 'Aravali Specialty Chemicals';

insert into ipo_peer_valuation (ipo_id, sector_median_pe, peer_avg_pe, sector_pe, nifty_pe, fetched_at, source)
select id, 24, 26, 26, 22, now(), 'manual' from ipos where name = 'Aravali Specialty Chemicals';

-- ── Kaveri Data Centers — expect the strongest composite in the sample set ──
with new_ipo as (
  insert into ipos (name, sector, listing_type, price_band_low, price_band_high, issue_open_date, issue_close_date, status)
  values ('Kaveri Data Centers', 'Digital Infrastructure', 'mainboard', 870, 920, '2026-08-26', '2026-08-28', 'open')
  returning id
)
insert into ipo_financials (ipo_id, diluted_eps, book_value_per_share, revenue_y0, revenue_y3, pat_y0, pat_y3, debt, equity, ebit, capital_employed, ocf, pat, revenue, net_worth, rpt, promoter_pre, promoter_post, fresh_issue_cr, ofs_cr, lock_in_days, pledged_shares, total_promoter_shares, auditor_changes_in_3y, contingent_liabilities, updated_by)
select id, 28.4, 180, 980, 1980, 95, 210, 380, 1980, 480, 2360, 260, 210, 1980, 1980, 30, 70, 66, 1800, 200, 90, 0, 264000000, 0, 88, 'seed'
from new_ipo;

insert into ipo_subscription_snapshots (ipo_id, qib_bid, qib_reserved, nii_bid, nii_reserved, rii_bid, rii_reserved, source)
select id, 63000000, 3500000, 16800000, 1400000, 10500000, 2100000, 'manual' from ipos where name = 'Kaveri Data Centers';

insert into ipo_gmp_snapshots (ipo_id, gmp_value, source)
select id, 210, 'manual' from ipos where name = 'Kaveri Data Centers';

insert into ipo_peer_valuation (ipo_id, sector_median_pe, peer_avg_pe, sector_pe, nifty_pe, fetched_at, source)
select id, 32, 34, 32, 22, now(), 'manual' from ipos where name = 'Kaveri Data Centers';

-- ── Coral Bay Hospitality — expect a "healthy" composite ────────────────────
with new_ipo as (
  insert into ipos (name, sector, listing_type, price_band_low, price_band_high, issue_open_date, issue_close_date, status)
  values ('Coral Bay Hospitality', 'Hospitality & Resorts', 'mainboard', 585, 615, '2026-08-26', '2026-08-28', 'open')
  returning id
)
insert into ipo_financials (ipo_id, diluted_eps, book_value_per_share, revenue_y0, revenue_y3, pat_y0, pat_y3, debt, equity, ebit, capital_employed, ocf, pat, revenue, net_worth, rpt, promoter_pre, promoter_post, fresh_issue_cr, ofs_cr, lock_in_days, pledged_shares, total_promoter_shares, auditor_changes_in_3y, contingent_liabilities, updated_by)
select id, 18.6, 92, 620, 1080, 42, 88, 260, 980, 190, 1240, 105, 88, 1080, 980, 22, 100, 74, 800, 0, 90, 0, 191000000, 0, 65, 'seed'
from new_ipo;

insert into ipo_subscription_snapshots (ipo_id, qib_bid, qib_reserved, nii_bid, nii_reserved, rii_bid, rii_reserved, source)
select id, 21250000, 2500000, 4000000, 1000000, 3000000, 1500000, 'manual' from ipos where name = 'Coral Bay Hospitality';

insert into ipo_gmp_snapshots (ipo_id, gmp_value, source)
select id, 58, 'manual' from ipos where name = 'Coral Bay Hospitality';

insert into ipo_peer_valuation (ipo_id, sector_median_pe, peer_avg_pe, sector_pe, nifty_pe, fetched_at, source)
select id, 34, 36, 34, 22, now(), 'manual' from ipos where name = 'Coral Bay Hospitality';

-- ── Vindhya Steel Works — expect a "caution/weak" composite (heavy OFS, pledged shares) ──
with new_ipo as (
  insert into ipos (name, sector, listing_type, price_band_low, price_band_high, issue_open_date, issue_close_date, status)
  values ('Vindhya Steel Works', 'Metals & Steel', 'mainboard', 245, 260, '2026-08-27', '2026-08-29', 'open')
  returning id
)
insert into ipo_financials (ipo_id, diluted_eps, book_value_per_share, revenue_y0, revenue_y3, pat_y0, pat_y3, debt, equity, ebit, capital_employed, ocf, pat, revenue, net_worth, rpt, promoter_pre, promoter_post, fresh_issue_cr, ofs_cr, lock_in_days, pledged_shares, total_promoter_shares, auditor_changes_in_3y, contingent_liabilities, updated_by)
select id, 11.4, 95, 5200, 6100, 180, 210, 2400, 3100, 480, 5500, 260, 210, 6100, 3100, 130, 68, 44, 300, 1700, 30, 12000000, 176000000, 1, 950, 'seed'
from new_ipo;

insert into ipo_subscription_snapshots (ipo_id, qib_bid, qib_reserved, nii_bid, nii_reserved, rii_bid, rii_reserved, source)
select id, 15000000, 6000000, 6250000, 2500000, 4550000, 3500000, 'manual' from ipos where name = 'Vindhya Steel Works';

insert into ipo_gmp_snapshots (ipo_id, gmp_value, source)
select id, 8, 'manual' from ipos where name = 'Vindhya Steel Works';

insert into ipo_peer_valuation (ipo_id, sector_median_pe, peer_avg_pe, sector_pe, nifty_pe, fetched_at, source)
select id, 14, 15, 14, 22, now(), 'manual' from ipos where name = 'Vindhya Steel Works';

-- ── Himal Renewables — SME, expect a "weak" composite (thin demand, small scale) ──
with new_ipo as (
  insert into ipos (name, sector, listing_type, price_band_low, price_band_high, issue_open_date, issue_close_date, status)
  values ('Himal Renewables', 'Renewable Energy EPC', 'sme', 90, 95, '2026-08-24', '2026-08-26', 'open')
  returning id
)
insert into ipo_financials (ipo_id, diluted_eps, book_value_per_share, revenue_y0, revenue_y3, pat_y0, pat_y3, debt, equity, ebit, capital_employed, ocf, pat, revenue, net_worth, rpt, promoter_pre, promoter_post, fresh_issue_cr, ofs_cr, lock_in_days, pledged_shares, total_promoter_shares, auditor_changes_in_3y, contingent_liabilities, updated_by)
select id, 6.1, 42, 38, 61, 3.2, 5.4, 18, 58, 9.5, 76, 3.0, 5.4, 61, 58, 4, 78, 60, 40, 5, 30, 0, 14400000, 0, 12, 'seed'
from new_ipo;

insert into ipo_subscription_snapshots (ipo_id, qib_bid, qib_reserved, nii_bid, nii_reserved, rii_bid, rii_reserved, source)
select id, 260000, 200000, 90000, 150000, 0, 250000, 'manual' from ipos where name = 'Himal Renewables';

insert into ipo_gmp_snapshots (ipo_id, gmp_value, source)
select id, 2, 'manual' from ipos where name = 'Himal Renewables';

insert into ipo_peer_valuation (ipo_id, sector_median_pe, peer_avg_pe, sector_pe, nifty_pe, fetched_at, source)
select id, 16, 15, 16, 22, now(), 'manual' from ipos where name = 'Himal Renewables';

-- ── Suryodaya Fintech — expect a "weak" composite; deliberately exercises NM/zero-policy paths ──
with new_ipo as (
  insert into ipos (name, sector, listing_type, price_band_low, price_band_high, issue_open_date, issue_close_date, status)
  values ('Suryodaya Fintech', 'Fintech / Digital Lending', 'mainboard', 295, 310, '2026-08-28', '2026-09-01', 'open')
  returning id
)
insert into ipo_financials (ipo_id, diluted_eps, book_value_per_share, revenue_y0, revenue_y3, pat_y0, pat_y3, debt, equity, ebit, capital_employed, ocf, pat, revenue, net_worth, rpt, promoter_pre, promoter_post, fresh_issue_cr, ofs_cr, lock_in_days, pledged_shares, total_promoter_shares, auditor_changes_in_3y, contingent_liabilities, updated_by)
select id, -4.8, 38, 380, 890, -45, -18, 90, 310, -25, 400, -30, -18, 890, 310, 15, 65, 51, 700, 200, 30, 0, 130000000, 2, 120, 'seed'
from new_ipo;

insert into ipo_subscription_snapshots (ipo_id, qib_bid, qib_reserved, nii_bid, nii_reserved, rii_bid, rii_reserved, source)
select id, 10000000, 4000000, 3750000, 1500000, 3750000, 2500000, 'manual' from ipos where name = 'Suryodaya Fintech';

insert into ipo_gmp_snapshots (ipo_id, gmp_value, source)
select id, -12, 'manual' from ipos where name = 'Suryodaya Fintech';

insert into ipo_peer_valuation (ipo_id, sector_median_pe, peer_avg_pe, sector_pe, nifty_pe, fetched_at, source)
select id, 30, 32, 30, 22, now(), 'manual' from ipos where name = 'Suryodaya Fintech';
