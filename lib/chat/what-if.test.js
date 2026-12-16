import { expect, test } from 'vitest';
import request from '@/contracts/chat.request.json';
import { checkChanges } from './what-if.js';

test.each([
  {}, { margin: -1 }, { margin: 10000001 }, { margin: 2010.5 }, { loan_amount: 1000 },
  { profit_per_100: 0 }, { profit_per_100: 101 }, { monthly_fixed_cost: null },
  { monthly_fixed_cost: 12.5 }, { expected_monthly_sales: -1 },
  { expected_monthly_sales: Number.MAX_SAFE_INTEGER + 1 },
])('refuses invalid changes %j', (changes) => {
  expect(checkChanges(changes, request.inputs)).toEqual({ ok: false, messageKey: 'what_if_ask_again' });
});

test.each([
  [{ profit_per_100: 24.5 }, 'what_if_need_costs'],
  [{ monthly_fixed_cost: 0 }, 'what_if_need_profit'],
])('asks for the other sales input when checking %j', (changes, messageKey) => {
  const inputs = { ...request.inputs, profit_per_100: null, monthly_fixed_cost: null };
  expect(checkChanges(changes, inputs)).toEqual({ ok: false, messageKey });
});

test('accepts zero sales and merges changes without losing the other inputs', () => {
  const changes = { margin: 200000, expected_monthly_sales: 0 };
  expect(checkChanges(changes, request.inputs)).toEqual({
    ok: true, inputs: { ...request.inputs, ...changes }, changes,
  });
});

test('asks for a report before running a scenario', () => {
  expect(checkChanges({ margin: 200000 }, null)).toEqual({
    ok: false, messageKey: 'ready_report_missing',
  });
});
