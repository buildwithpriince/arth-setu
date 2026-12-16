import { describe, expect, it } from 'vitest';
import cases from '../../contracts/finance-test-cases.json';
import sample from '../../contracts/finance-plan.response.json';
import { buildSchedule } from './index.js';
import { calculateLoan } from './plan.js';

const TERM_LOAN = {
  loan: 900000,
  rate: 800,
  total_quarters: 28,
  interest_only_quarters: 2,
  mode: 'pay',
};

describe('the eight agreed cases', () => {
  it.each(cases)('savings $margin, $interest_only_mode', (expected) => {
    const { scheme, loan_amount } = calculateLoan(expected.margin);
    const result = buildSchedule({
      loan: loan_amount,
      rate: scheme.annual_rate,
      total_quarters: scheme.total_quarters,
      interest_only_quarters: scheme.interest_only_quarters,
      mode: expected.interest_only_mode,
    });
    const lastRow = result.schedule.at(-1);
    const totalInterest = result.schedule.reduce((sum, row) => sum + row.interest, 0);

    expect(result.quarterly_instalment).toBe(expected.quarterly_instalment);
    expect(lastRow.payment).toBe(expected.last_payment);
    expect(lastRow.closing).toBe(0);
    expect(result.schedule).toHaveLength(scheme.total_quarters);
    expect(totalInterest).toBe(expected.total_interest);
    expect(result.total_repayment).toBe(loan_amount + totalInterest);
  });
});

describe('the table', () => {
  it('matches every row of the agreed sample', () => {
    expect(buildSchedule(TERM_LOAN).schedule).toEqual(sample.schedule);
  });

  it('keeps the balance the same when the user pays the interest', () => {
    const { schedule } = buildSchedule(TERM_LOAN);
    expect(schedule[1].payment).toBe(18000);
    expect(schedule[1].closing).toBe(900000);
  });

  it('adds the interest to the balance when the user pays nothing', () => {
    const { schedule } = buildSchedule({ ...TERM_LOAN, mode: 'capitalise' });
    expect(schedule[0]).toMatchObject({ payment: 0, interest: 18000, closing: 918000 });
    expect(schedule[1]).toMatchObject({ payment: 0, interest: 18360, closing: 936360 });
  });
});

describe('other loans', () => {
  it('works for a bank loan at 12% with 4 interest-only quarters', () => {
    const result = buildSchedule({
      ...TERM_LOAN,
      loan: 800000,
      rate: 1200,
      interest_only_quarters: 4,
    });
    expect(result.quarterly_instalment).toBe(47238);
    expect(result.total_repayment).toBe(1229710);
  });

  it('works with no interest', () => {
    const result = buildSchedule({ ...TERM_LOAN, rate: 0 });
    expect(result.quarterly_instalment).toBe(34615);
    expect(result.total_repayment).toBe(900000);
    expect(result.schedule.at(-1).closing).toBe(0);
  });
});
