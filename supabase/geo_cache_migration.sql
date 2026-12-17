-- Idempotent migration for hyper-local geospatial caching & all-India villages.
-- Safe to run multiple times in Supabase SQL editor.

alter table villages add column if not exists district text default '';
alter table villages add column if not exists state text default 'Gujarat';
alter table villages add column if not exists source text default 'census_2011';

create table if not exists region_geo_cache (
  geo_hash text primary key,
  region_label text,
  category text not null,
  lat double precision not null,
  lon double precision not null,
  competitors_5km jsonb not null default '[]'::jsonb,
  competitors_10km jsonb not null default '[]'::jsonb,
  demand_anchors_10km jsonb not null default '[]'::jsonb,
  clusters jsonb not null default '[]'::jsonb,
  osm_coverage_level text not null default 'none',
  niche_classification jsonb not null default '{}'::jsonb,
  source text not null default 'overpass_live',
  retrieved_at timestamptz not null default now()
);

create index if not exists region_geo_cache_retrieved_idx on region_geo_cache (retrieved_at desc);

alter table region_geo_cache enable row level security;
revoke all on region_geo_cache from anon, authenticated;
grant select, insert, update, delete on region_geo_cache to service_role;
