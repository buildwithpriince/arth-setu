-- Run once in the Supabase SQL editor, after schema.sql. It only adds two tables.
-- These tables are for showing scheme details. The calculations use the rules in our code:
-- lib/finance/schemes.js and lib/schemes/rules.js. Change a rule in both places.

begin;

-- The two given schemes.
create table if not exists scheme_configs (
  scheme_id text primary key,
  name text not null,
  max_project_cost integer not null check (max_project_cost > 0),
  max_loan integer not null check (max_loan > 0),
  annual_rate integer not null check (annual_rate >= 0),   -- 650 means 6.5%
  total_quarters integer not null check (total_quarters > 0),
  interest_only_quarters integer not null,                 -- part of total_quarters
  loan_percent integer not null check (loan_percent between 1 and 100),
  source text not null,
  checked_on date,                                         -- null means "not checked yet"
  check (interest_only_quarters >= 0 and interest_only_quarters < total_quarters)
);

-- Other schemes to compare with. null means "no such rule".
-- There is no interest column, because the bank sets the interest.
create table if not exists alternative_scheme_configs (
  scheme_id text primary key,
  name text not null,
  own_money_percent integer not null check (own_money_percent between 0 and 100),
  own_money_percent_special integer,                       -- for special groups
  no_own_money_up_to integer,                              -- in rupees
  government_percent integer not null check (government_percent between 0 and 100),
  government_percent_special integer,
  max_loan integer,
  max_project_cost_sell integer,
  max_project_cost_make integer,
  total_quarters integer not null check (total_quarters > 0),
  interest_only_quarters integer not null,
  longer_time_above integer,                               -- in rupees
  longer_total_quarters integer,
  longer_interest_only_quarters integer,
  note text,
  source_url text not null,
  checked_on date                                          -- null means "not checked yet"
);

-- Lock both tables, like the others. Our server may only read them.
alter table scheme_configs enable row level security;
alter table alternative_scheme_configs enable row level security;
revoke all on scheme_configs, alternative_scheme_configs from anon, authenticated, service_role;
grant select on scheme_configs, alternative_scheme_configs to service_role;

insert into scheme_configs
  (scheme_id, name, max_project_cost, max_loan, annual_rate,
   total_quarters, interest_only_quarters, loan_percent, source, checked_on)
values
  ('micro_finance', 'Micro Finance Scheme', 140000, 125000, 650, 12, 1, 90, 'Problem statement', '2026-12-16'),
  ('term_loan', 'Term Loan Scheme', 5000000, 4500000, 800, 28, 2, 90, 'Problem statement', '2026-12-16')
on conflict (scheme_id) do nothing;

-- From docs/prd/schemes.md. Jeet fills in checked_on after opening each link.
insert into alternative_scheme_configs
  (scheme_id, name, own_money_percent, own_money_percent_special, no_own_money_up_to,
   government_percent, government_percent_special, max_loan,
   max_project_cost_sell, max_project_cost_make, total_quarters, interest_only_quarters,
   longer_time_above, longer_total_quarters, longer_interest_only_quarters,
   note, source_url, checked_on)
values
  ('mudra', 'PM Mudra Loan', 20, null, 50000,
   0, null, 1000000,
   null, null, 20, 2,
   500000, 28, 4,
   'SBI terms, for a first-time borrower. The bank decides.',
   'https://sbi.bank.in/web/agri-rural/pradhan-mantri-mudra-yojna', null),
  ('pmegp', 'PMEGP', 10, 5, null,
   25, 35, null,
   2000000, 5000000, 28, 2,
   null, null, null,
   'Village rates. The interest-only time is our assumption.',
   'https://myscheme.gov.in/schemes/pmegp', null)
on conflict (scheme_id) do nothing;

commit;
