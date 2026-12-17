import { describe, expect, it } from 'vitest';
import {
  ASKS_ACTIVITY, answersFromExample, chooseBusiness, EMPTY_ANSWERS, findVillages, firstProblem, nearestVillages, planInputFrom, readNumber,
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

describe('firstProblem', () => {
  const ready = { ...EMPTY_ANSWERS, village: POR, category: 'dairy', margin: 50000 };

  it('names the first step that is not complete', () => {
    expect(firstProblem(EMPTY_ANSWERS)).toBe('village');
    expect(firstProblem({ ...EMPTY_ANSWERS, village: POR })).toBe('business');
    expect(firstProblem(ready)).toBeNull();
  });

  it.each([[undefined, 'savings'], [999, 'savings'], [1000, null], [10000000, null], [10000001, 'savings']])(
    'savings of %s give %s',
    (margin, problem) => expect(firstProblem({ ...ready, margin })).toBe(problem),
  );
});

it('fills every answer from an example and marks it as one', () => {
  const inputs = { margin: 12000, category: 'retail', shops_user_count: null };
  expect(answersFromExample({ village: POR, inputs })).toEqual({
    ...EMPTY_ANSWERS, ...inputs, village: POR, is_example: true,
  });
});

it('asks make or sell only for textiles', () => {
  expect(ASKS_ACTIVITY).toEqual(['textiles']);
  expect(chooseBusiness({}, 'retail').activity).toBe('sell');
  expect(chooseBusiness({}, 'dairy').activity).toBe('make');
});

it('sends sales parts to the plan only when both are known', () => {
  const basic = { margin: 100000, category: 'dairy', interest_only_mode: 'capitalise' };
  expect(planInputFrom({ margin: 999 })).toBeNull();
  expect(planInputFrom({ margin: 100000, ...SALES })).toEqual({ margin: 100000 });
  expect(planInputFrom({ ...basic, profit_per_100: 20 })).toEqual(basic);
  expect(planInputFrom({ ...basic, ...SALES })).toEqual({ ...basic, ...SALES });
});

it('finds villages by their first letters', () => {
  expect(findVillages(VILLAGES, ' po')).toEqual([POR]);
  expect(findVillages(VILLAGES, '')).toEqual([]);
});

it('lists the nearest villages first, but not from far away', () => {
  const near = nearestVillages(VILLAGES, { lat: 22.15, lon: 73.142 });
  expect(near[0].village).toBe(ITOLA);
  expect(near.map(({ km }) => km)).toEqual(near.map(({ km }) => km).toSorted((a, b) => a - b));
  expect(nearestVillages(VILLAGES, { lat: 23.02, lon: 72.57 })).toEqual([]);
});

it('sets what each business does, and leaves repair and other work open', () => {
  const activityOf = (category) => chooseBusiness(EMPTY_ANSWERS, category).activity;
  expect(['dairy', 'retail', 'textiles', 'mill'].map(activityOf)).toEqual(['make', 'sell', 'make', 'make']);
  expect(activityOf('repair')).toBeUndefined();
  expect(activityOf('other')).toBeUndefined();
});
