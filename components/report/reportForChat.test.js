import { describe, expect, it } from 'vitest';
import sample from '@/contracts/report.response.json';
import { BUSINESSES, chooseBusiness, EMPTY_ANSWERS } from '../start/answers';
import { reportForChat } from './reportForChat';

const POR = { code: '519894', name: 'Por', block: 'Vadodara', lat: 22.13653, lon: 73.18683 };
const SALES = { profit_per_100: 20, monthly_fixed_cost: 12000, expected_monthly_sales: 140000 };
const TAILOR = {
  ...EMPTY_ANSWERS, ...SALES, village: POR, category: 'textiles', activity: 'make', margin: 100000,
};

describe('the report the chat gets', () => {
  it('has the same numbers as the agreed example', () => {
    const { finance, comparison, inputs } = reportForChat(TAILOR);
    expect(finance).toEqual(sample.finance);
    expect(comparison).toEqual(sample.comparison);
    expect(inputs).toEqual({
      ...SALES, margin: 100000, category: 'textiles', activity: 'make', interest_only_mode: 'pay',
    });
  });

  it.each([
    ['answers are still loading', null],
    ['no business is chosen', { ...TAILOR, category: undefined }],
    ['savings are too small', { ...TAILOR, margin: 999 }],
    ['savings are empty', { ...TAILOR, margin: undefined }],
  ])('is null when %s', (_, answers) => {
    expect(reportForChat(answers)).toBeNull();
  });

  it.each(BUSINESSES)('works for %s', (category) => {
    const report = reportForChat(chooseBusiness(TAILOR, category));
    expect(report.finance.loan_amount).toBe(900000);
    expect(report.comparison.options).toHaveLength(3);
  });

  it('has no sales result when the user skipped the sales questions', () => {
    const { finance } = reportForChat({ ...TAILOR, profit_per_100: undefined });
    expect(finance.sales_target).toBeNull();
    expect(finance.affordability).toBeNull();
  });
});

describe('the place the chat gets', () => {
  it('uses the names agreed in the contract', () => {
    const { location } = reportForChat(TAILOR);
    expect(location.village).toEqual(sample.location.village);
    expect(location.radius_km).toBe(10);
  });

  it('keeps "I don\'t know" as null and never turns it into 0', () => {
    const { location } = reportForChat(TAILOR);
    const unknown = { value: null, quality: 'missing' };
    expect(location).toMatchObject({ people: unknown, shops_on_map: unknown, shops_user_count: unknown });
  });

  it('passes on the shops the map shows', () => {
    const { location } = reportForChat(TAILOR, 5);
    expect(location.shops_on_map).toEqual({ value: 5, quality: 'partial' });
  });

  it('keeps a real 0 that the user counted', () => {
    const { location } = reportForChat({ ...TAILOR, shops_user_count: 0 });
    expect(location.shops_user_count).toEqual({ value: 0, quality: 'user_reported' });
  });

  it('is null without a village, but the loan still works', () => {
    const report = reportForChat({ ...TAILOR, village: undefined });
    expect(report.location).toBeNull();
    expect(report.finance.loan_amount).toBe(900000);
  });
});
