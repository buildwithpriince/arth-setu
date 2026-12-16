import { affordability, budgetSplit, MONTHS_PER_QUARTER, salesTarget } from './sales.js';
import { buildSchedule } from './schedule.js';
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

function describeScheme(scheme) {
  return {
    id: scheme.id,
    name: scheme.name,
    annual_rate_percent: scheme.annual_rate / 100,
    total_quarters: scheme.total_quarters,
    interest_only_quarters: scheme.interest_only_quarters,
  };
}

function salesParts(input, loan, instalment, mode) {
  // Without profit and costs we cannot say anything about sales.
  if (input.profit_per_100 == null || input.monthly_fixed_cost == null) {
    return { sales_target: null, affordability: null, budget_split: null };
  }

  const shared = {
    category: input.category,
    profitPer100: input.profit_per_100,
    monthlyFixedCost: input.monthly_fixed_cost,
    instalment,
  };
  const target = salesTarget(shared);
  const expectedSales = input.expected_monthly_sales ?? null;
  const loanDetails = { loan: loan.loan_amount, scheme: loan.scheme, mode };

  return {
    sales_target: target,
    affordability:
      expectedSales === null ? null : affordability({ ...shared, ...loanDetails, expectedSales }),
    budget_split: budgetSplit({
      ...shared,
      projectCost: loan.project_cost,
      monthlySales: expectedSales ?? target.comfortable_monthly_sales,
    }),
  };
}

// The input must already be checked with planInput from input.js.
export function buildPlan(input) {
  const mode = input.interest_only_mode ?? 'pay';
  const { scheme, warnings, ...amounts } = calculateLoan(input.margin);
  const payments = buildSchedule({
    loan: amounts.loan_amount,
    rate: scheme.annual_rate,
    total_quarters: scheme.total_quarters,
    interest_only_quarters: scheme.interest_only_quarters,
    mode,
  });
  const sales = salesParts(input, { ...amounts, scheme }, payments.quarterly_instalment, mode);
  if (sales.budget_split?.working_capital > amounts.project_cost) {
    warnings.push('WORKING_CAPITAL_EXCEEDS_PROJECT');
  }

  return {
    scheme: describeScheme(scheme),
    ...amounts,
    ...payments,
    monthly_saving_needed: Math.ceil(payments.quarterly_instalment / MONTHS_PER_QUARTER),
    total_interest: payments.total_repayment - amounts.loan_amount,
    interest_only_mode: mode,
    ...sales,
    warnings,
  };
}
