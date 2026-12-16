import { describe, expect, it } from 'vitest';
import {
  chooseBusiness, EMPTY_ANSWERS, findVillages, nearestVillage, planInputFrom, problemIn, readNumber,
} from './answers.js';

const POR = { code: '519894', name: 'Por', block: 'Vadodara', lat: 22.13653, lon: 73.18683 };
const ITOLA = { code: '519883', name: 'Itola', block: 'Vadodara', lat: 22.14899, lon: 73.14093 };
const VILLAGES = [POR, ITOLA];
const SALES = { profit_per_100: 20, monthly_fixed_cost: 0, expected_monthly_sales: 0 };

it('reads a number with commas, and an empty box as no answer', () => {
  expect(readNumber('1,00,000')).toBe(100000);
  expect(readNumber('0')).toBe(0);
  expect(readNumber('')).toBeUndefined();
});

describe('problemIn', () => {
  it.each(['village', 'business', 'savings', 'shops'])('stops an empty %s step', (step) => {
    expect(problemIn(step, EMPTY_ANSWERS)).toBe(`need_${step}`);
  });

  it.each([[999, 'need_savings'], [1000, null], [10000000, null], [10000001, 'need_savings']])(
    'savings of %i give %s',
    (margin, problem) => expect(problemIn('savings', { margin })).toBe(problem),
  );

  it('accepts "I don\'t know" and 0 shops', () => {
    expect(problemIn('shops', { shops_user_count: null })).toBeNull();
    expect(problemIn('shops', { shops_user_count: 0 })).toBeNull();
  });

  it('accepts 0 costs and 0 sales, but not keeping 0 or 101', () => {
    expect(problemIn('sales', SALES)).toBeNull();
    expect(problemIn('sales', { ...SALES, profit_per_100: 0 })).toBe('need_profit');
    expect(problemIn('sales', { ...SALES, profit_per_100: 101 })).toBe('need_profit');
  });
});

it('asks make or sell only for textiles', () => {
  expect(chooseBusiness({}, 'retail').activity).toBe('sell');
  expect(chooseBusiness({}, 'dairy').activity).toBe('make');
});

it('sends sales parts to the plan only when both are known', () => {
  const basic = { margin: 100000, category: 'dairy' };
  expect(planInputFrom({ margin: 100000 })).toBeNull();
  expect(planInputFrom({ ...basic, profit_per_100: 20 })).toEqual(basic);
  expect(planInputFrom({ ...basic, ...SALES })).toEqual({ ...basic, ...SALES });
});

it('finds villages by their first letters', () => {
  expect(findVillages(VILLAGES, ' po')).toEqual([POR]);
  expect(findVillages(VILLAGES, '')).toEqual([]);
});

it('finds the nearest village, but not from far away', () => {
  expect(nearestVillage(VILLAGES, { lat: 22.15, lon: 73.142 })).toBe(ITOLA);
  expect(nearestVillage(VILLAGES, { lat: 23.02, lon: 72.57 })).toBeNull();
});
