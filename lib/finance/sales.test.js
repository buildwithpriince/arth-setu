import { describe, expect, it } from 'vitest';
import sample from '../../contracts/finance-plan.response.json';
import { calculateLoan } from './plan.js';
import { affordability, budgetSplit, salesTarget } from './sales.js';
import { buildSchedule } from './schedule.js';

function run({ savings, category, profit, fixed, expected, mode = 'pay' }) {
  const { scheme, loan_amount: loan, project_cost } = calculateLoan(savings);
  const { quarterly_instalment: instalment } = buildSchedule({
    loan,
    rate: scheme.annual_rate,
    total_quarters: scheme.total_quarters,
    interest_only_quarters: scheme.interest_only_quarters,
    mode,
  });
  const shared = { category, profitPer100: profit, monthlyFixedCost: fixed, instalment };
  return {
    target: salesTarget(shared),
    result: affordability({ ...shared, expectedSales: expected, loan, scheme, mode }),
    budget: budgetSplit({ ...shared, projectCost: project_cost, monthlySales: expected }),
  };
}

const TEXTILES = { savings: 100000, category: 'textiles', profit: 20, fixed: 12000, expected: 140000 };
const DAIRY = { savings: 50000, category: 'dairy', profit: 30, fixed: 8000, expected: 70000 };
const BIG_TEXTILES = { savings: 150000, category: 'textiles', profit: 35, fixed: 25000, expected: 110000 };

describe('the three agreed examples', () => {
  it.each([
    [TEXTILES, 134549, 5175, 1.07, 'tight', 772647],
    [DAIRY, 51517, 1718, 1.74, 'comfortable', 450000],
    [BIG_TEXTILES, 135328, 5205, 0.6, 'not_affordable', 651921],
  ])('%o', (input, monthly, daily, ratio, status, safer) => {
    const { target, result } = run(input);
    expect(target.minimum_monthly_sales).toBe(monthly);
    expect(target.minimum_daily_sales).toBe(daily);
    expect(result.coverage_ratio).toBe(ratio);
    expect(result.status).toBe(status);
    expect(result.safer_loan_amount).toBe(safer);
  });

  it('matches every sales number in the agreed sample', () => {
    const { target, result, budget } = run(TEXTILES);
    expect(target).toEqual(sample.sales_target);
    expect(result).toEqual(sample.affordability);
    expect(budget).toEqual(sample.budget_split);
  });
});

describe('status limits, with a payment of 30,000 and profit of 20', () => {
  const { scheme } = calculateLoan(100000);
  const check = (expectedSales) =>
    affordability({
      expectedSales, profitPer100: 20, monthlyFixedCost: 0, instalment: 30000,
      loan: 900000, scheme, mode: 'pay',
    });

  it.each([
    [49999, 'not_affordable', 0.99],
    [50000, 'tight', 1],
    [62499, 'tight', 1.24],
    [62500, 'comfortable', 1.25],
  ])('sales of %i are %s', (sales, status, ratio) => {
    expect(check(sales)).toMatchObject({ status, coverage_ratio: ratio });
  });
});

describe('harder cases', () => {
  it('gives a safer loan of 0 when the business makes a loss', () => {
    const { result } = run({ ...TEXTILES, expected: 10000 });
    expect(result.quarterly_surplus).toBe(-30000);
    expect(result).toMatchObject({ status: 'not_affordable', safer_loan_amount: 0 });
  });

  it('gives a smaller safer loan when interest joins the balance', () => {
    const { result } = run({ ...TEXTILES, mode: 'capitalise' });
    expect(result.safer_loan_amount).toBe(742644);
  });

  it('works with no fixed costs', () => {
    const { target } = run({ ...DAIRY, fixed: 0 });
    expect(target.minimum_monthly_sales).toBe(24850);
  });

  it('never shows negative equipment money', () => {
    const { budget } = run({ ...TEXTILES, savings: 10000 });
    expect(budget).toEqual({ working_capital: 148000, equipment_and_setup: 0 });
  });
});
