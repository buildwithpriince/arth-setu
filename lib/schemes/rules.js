export const RULES_CHECKED_ON = '2026-12-16';
export const DEFAULT_BANK_RATE_PERCENT = 12;
export const MIN_BANK_RATE_PERCENT = 0;
export const MAX_BANK_RATE_PERCENT = 100;
export const HUNDREDTHS_PER_PERCENT = 100;
export const PERCENT_DIVISOR = 100;

export const GIVEN_REASON = 'SC_FAMILIES_ONLY';

export const MUDRA = {
  id: 'mudra',
  name: 'PM Mudra Loan',
  source: 'https://sbi.bank.in/web/agri-rural/pradhan-mantri-mudra-yojna',
  no_own_money_limit: 50000,
  own_money_percent: 20,
  max_loan: 1000000,
  short_project_limit: 500000,
  short_time: { total_quarters: 20, interest_only_quarters: 2 },
  long_time: { total_quarters: 28, interest_only_quarters: 4 },
  reasons: ['BANK_DECIDES'],
};

export const PMEGP = {
  id: 'pmegp',
  name: 'PMEGP',
  source: 'https://myscheme.gov.in/schemes/pmegp',
  guidelines: 'https://kviconline.gov.in/pmegpeportal/dashboard/notification/Revised_PMEGP_Scheme_Guidelines_07122023_compressed.pdf',
  own_money_percent: 10,
  special_own_money_percent: 5,
  help_percent: 25,
  special_help_percent: 35,
  limits: {
    make: { government_help: 5000000, class_eight: 1000000 },
    sell: { government_help: 2000000, class_eight: 500000 },
  },
  time: { total_quarters: 28, interest_only_quarters: 2 },
  reasons: ['PMEGP_NEW_UNITS_ONLY', 'PMEGP_HELP_LOCKED_3_YEARS', 'PMEGP_STATUS_CHECK'],
};
