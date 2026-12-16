import {
  LOAN_PERCENT,
  MAX_PROJECT_COST,
  PROJECT_COST_PER_RUPEE_SAVED,
  SCHEMES,
} from './schemes.js';

export function chooseScheme(projectCost) {
  return SCHEMES.find((scheme) => projectCost <= scheme.max_project_cost);
}

export function loanForProject(projectCost, scheme) {
  // Multiply first: 0.9 cannot be stored exactly, but whole numbers can.
  const share = Math.floor((projectCost * LOAN_PERCENT) / 100);
  return Math.min(share, scheme.max_loan);
}

export function calculateLoan(margin) {
  const wantedCost = margin * PROJECT_COST_PER_RUPEE_SAVED;
  const projectCost = Math.min(wantedCost, MAX_PROJECT_COST);
  const scheme = chooseScheme(projectCost);
  const loan = loanForProject(projectCost, scheme);
  const ownMoney = projectCost - loan;

  const warnings = [];
  if (ownMoney > margin) warnings.push('LOAN_CAP_SHORTFALL');
  if (wantedCost > MAX_PROJECT_COST) warnings.push('PROJECT_CAPPED');

  return {
    scheme,
    margin_available: margin,
    project_cost: projectCost,
    loan_amount: loan,
    own_contribution: ownMoney,
    extra_cash_needed: Math.max(ownMoney - margin, 0),
    unused_margin: Math.max(margin - ownMoney, 0),
    warnings,
  };
}
