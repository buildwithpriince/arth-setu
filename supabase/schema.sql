-- Run once in the Supabase SQL editor.
-- Only our server reads these tables, using the secret key.

create table if not exists villages (
  village_code text primary key,        -- 2011 Census code, e.g. '519894'
  name text not null,
  block text not null,
  lat double precision not null,
  lon double precision not null,
  people_5km integer,                   -- null means "not known", never 0
  people_10km integer,
  people_year integer
);
create index if not exists villages_name_idx on villages (lower(name) text_pattern_ops);

-- Saved copy of every mapped shop in the district.
-- Used when the live map service fails.
create table if not exists shops (
  osm_id text primary key,              -- e.g. 'node/123'
  category text not null check (category in ('dairy', 'retail', 'textiles', 'mill', 'repair', 'other')),
  name text,
  lat double precision not null,
  lon double precision not null,
  fetched_at timestamptz not null default now()
);
create index if not exists shops_place_idx on shops (category, lat, lon);

-- Usual profit in different areas. Collected by the team, with a source for every row.
create table if not exists area_rates (
  id bigint generated always as identity primary key,
  category text not null check (category in ('dairy', 'retail', 'textiles', 'mill', 'repair', 'other')),
  area_type text not null check (area_type in ('near_city', 'rural')),
  profit_per_100_low numeric not null check (profit_per_100_low > 0),
  profit_per_100_high numeric not null check (profit_per_100_high <= 100),
  source text not null,
  collected_on date not null,
  unique (category, area_type),
  check (profit_per_100_low <= profit_per_100_high)
);

create table if not exists prices (
  id bigint generated always as identity primary key,
  category text not null check (category in ('dairy', 'retail', 'textiles', 'mill', 'repair', 'other')),
  item text not null,
  unit text not null,
  low numeric not null,
  high numeric not null,
  source text not null,
  source_url text,
  collected_on date not null,
  check (low <= high)
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  language text not null check (language in ('en', 'hi', 'gu')),
  inputs jsonb not null,
  result jsonb not null,
  created_at timestamptz not null default now()
);

-- Tables made before 17 Dec allow only three businesses. Running this again is safe.
alter table shops drop constraint if exists shops_category_check;
alter table shops add constraint shops_category_check check (category in ('dairy', 'retail', 'textiles', 'mill', 'repair', 'other'));
alter table area_rates drop constraint if exists area_rates_category_check;
alter table area_rates add constraint area_rates_category_check check (category in ('dairy', 'retail', 'textiles', 'mill', 'repair', 'other'));
alter table prices drop constraint if exists prices_category_check;
alter table prices add constraint prices_category_check check (category in ('dairy', 'retail', 'textiles', 'mill', 'repair', 'other'));

-- Lock every table. With security on and no policies, browsers can read nothing.
alter table villages enable row level security;
alter table shops enable row level security;
alter table area_rates enable row level security;
alter table prices enable row level security;
alter table reports enable row level security;

revoke all on villages, shops, area_rates, prices, reports from anon, authenticated;
grant select, insert, update, delete on villages, shops, area_rates, prices, reports to service_role;
