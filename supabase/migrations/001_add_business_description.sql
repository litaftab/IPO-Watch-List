-- Adds free-text business context, entered manually since there's no live
-- source for "what does this company actually do" beyond the sector label.
-- Already baked into schema.sql for fresh installs — only run this if your
-- database predates this column.
alter table ipos add column if not exists business_description text;
