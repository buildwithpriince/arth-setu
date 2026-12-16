// Rules from the problem statement. They are listed in docs/PRD.md.

// The smallest and largest savings we accept. From docs/CONTRACTS.md.
export const MIN_SAVINGS = 1000;
export const MAX_SAVINGS = 10000000;

// The user pays 10% of the project, so the project is 10 times the savings.
export const PROJECT_COST_PER_RUPEE_SAVED = 10;
export const LOAN_PERCENT = 90;

// Keep this list in order, smallest project limit first. The first one that fits is used.
// annual_rate is a whole number: 650 means 6.5%.
// interest_only_quarters are part of total_quarters, not added to them.
export const SCHEMES = [
  {
    id: 'micro_finance',
    name: 'Micro Finance Scheme',
    max_project_cost: 140000,
    max_loan: 125000,
    annual_rate: 650,
    total_quarters: 12,
    interest_only_quarters: 1,
  },
  {
    id: 'term_loan',
    name: 'Term Loan Scheme',
    max_project_cost: 5000000,
    max_loan: 4500000,
    annual_rate: 800,
    total_quarters: 28,
    interest_only_quarters: 2,
  },
];

export const MAX_PROJECT_COST = Math.max(...SCHEMES.map((scheme) => scheme.max_project_cost));
