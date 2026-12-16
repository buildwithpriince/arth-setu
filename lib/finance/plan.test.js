import { describe, expect, it } from 'vitest';
import cases from '../../contracts/finance-test-cases.json';
import { calculateLoan, chooseScheme } from './plan.js';

describe('the eight agreed cases', () => {
  it.each(cases)('savings $margin, $interest_only_mode', (expected) => {
    const result = calculateLoan(expected.margin);

    expect(result.scheme.id).toBe(expected.scheme_id);
    expect(result.project_cost).toBe(expected.project_cost);
    expect(result.loan_amount).toBe(expected.loan_amount);
    expect(result.own_contribution).toBe(expected.own_contribution);
    expect(result.warnings).toEqual(expected.warnings);
    expect(result.loan_amount + result.own_contribution).toBe(result.project_cost);
  });
});

describe('limits', () => {
  it('uses micro finance at exactly 1,40,000 and the term loan one rupee above', () => {
    expect(chooseScheme(140000).id).toBe('micro_finance');
    expect(chooseScheme(140001).id).toBe('term_loan');
  });

  it('needs no extra cash just before the loan cap', () => {
    expect(calculateLoan(13888).extra_cash_needed).toBe(0);
  });

  it('needs 1 rupee extra just after the loan cap', () => {
    const result = calculateLoan(13889);
    expect(result.loan_amount).toBe(125000);
    expect(result.extra_cash_needed).toBe(1);
    expect(result.warnings).toEqual(['LOAN_CAP_SHORTFALL']);
  });

  it('needs 1,000 extra with savings of 14,000', () => {
    expect(calculateLoan(14000).extra_cash_needed).toBe(1000);
  });

  it('shows the savings that a 50 lakh project cannot use', () => {
    const result = calculateLoan(600000);
    expect(result.unused_margin).toBe(100000);
    expect(result.extra_cash_needed).toBe(0);
  });
});
