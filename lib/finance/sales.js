import { RATE_DIVISOR } from './schedule.js';

// These are our own assumptions, not scheme rules.
const COMFORTABLE_RATIO = 1.25;
// Milk sells every day. We assume the others close about one day a week.
export const SELLING_DAYS = { dairy: 30, retail: 26, textiles: 26, mill: 26, repair: 26, other: 26 };
const STOCK_MONTHS = 1;
const FIXED_COST_MONTHS = 3;

export const MONTHS_PER_QUARTER = 3;

function monthlySalesFor(quarterlyPayment, profitPer100, monthlyFixedCost) {
  const neededPerMonth = quarterlyPayment / MONTHS_PER_QUARTER + monthlyFixedCost;
  return Math.ceil((neededPerMonth * 100) / profitPer100);
}

export function salesTarget({ category, profitPer100, monthlyFixedCost, instalment }) {
  const days = SELLING_DAYS[category];
  const minimum = monthlySalesFor(instalment, profitPer100, monthlyFixedCost);
  const comfortable = monthlySalesFor(
    instalment * COMFORTABLE_RATIO,
    profitPer100,
    monthlyFixedCost,
  );

  return {
    profit_per_100: profitPer100,
    monthly_fixed_cost: monthlyFixedCost,
    selling_days: days,
    minimum_monthly_sales: minimum,
    minimum_daily_sales: Math.ceil(minimum / days),
    comfortable_monthly_sales: comfortable,
    comfortable_daily_sales: Math.ceil(comfortable / days),
  };
}

// The payment formula run backwards: from a payment to the loan it can repay.
// It keeps the same scheme's interest and time, so it is an estimate.
export function saferLoan({ surplus, loan, scheme, mode }) {
  const payment = surplus / COMFORTABLE_RATIO;
  const quarters = scheme.total_quarters - scheme.interest_only_quarters;
  const r = scheme.annual_rate / RATE_DIVISOR;

  let safer = r === 0 ? payment * quarters : (payment * (1 - (1 + r) ** -quarters)) / r;
  // With 'capitalise' the balance grows first, so the starting loan must be smaller.
  if (mode === 'capitalise') safer /= (1 + r) ** scheme.interest_only_quarters;

  return Math.max(0, Math.min(Math.floor(safer), loan));
}

function repaymentStatus(surplus, instalment) {
  if (surplus >= instalment * COMFORTABLE_RATIO) return 'comfortable';
  if (surplus >= instalment) return 'tight';
  return 'not_affordable';
}

export function affordability({
  expectedSales, profitPer100, monthlyFixedCost, instalment, loan, scheme, mode,
}) {
  const monthlyProfit = (expectedSales * profitPer100) / 100;
  const surplus = (monthlyProfit - monthlyFixedCost) * MONTHS_PER_QUARTER;

  return {
    expected_monthly_sales: expectedSales,
    quarterly_surplus: Math.round(surplus),
    // Rounded down, so 0.996 never shows as 1.00 beside "too big for now".
    coverage_ratio: Math.floor((surplus * 100) / instalment) / 100,
    status: repaymentStatus(surplus, instalment),
    safer_loan_amount: saferLoan({ surplus, loan, scheme, mode }),
  };
}

export function budgetSplit({ projectCost, monthlySales, profitPer100, monthlyFixedCost }) {
  const stock = Math.round((monthlySales * (100 - profitPer100) * STOCK_MONTHS) / 100);
  const runningMoney = stock + monthlyFixedCost * FIXED_COST_MONTHS;

  return {
    working_capital: runningMoney,
    // Never negative. 0 means the running money uses up the whole project.
    equipment_and_setup: Math.max(projectCost - runningMoney, 0),
  };
}
