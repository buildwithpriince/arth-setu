import { expect, test, vi } from 'vitest';
import request from '@/contracts/chat.request.json';
import response from '@/contracts/chat.response.json';
import { buildPlan } from '@/lib/finance';
import { applyWhatIf, checkChanges, whatIfResponse } from './what-if.js';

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

const scenario = { inputs: request.inputs, changes: response.changes, language: 'en' };

test('uses the actual finance plan once and matches the 2 lakh contract numbers', () => {
  const calculate = vi.fn(buildPlan);
  expect(applyWhatIf(scenario, calculate)).toEqual(response.result);
  expect(calculate).toHaveBeenCalledTimes(1);
  const reply = whatIfResponse(scenario);
  expect(reply).toEqual({ ...response, reply: expect.any(String) });
  expect(reply.reply).toMatch(/^With savings of ₹2,00,000/);
  expect(reply.reply).toContain('This loan is too big for now.');
  expect(reply.reply).toContain('₹7,72,647');
});

test('warns with the safer amount when the loan is tight', () => {
  const reply = whatIfResponse({ ...scenario, changes: { margin: 100000 } });
  expect(reply.result.status).toBe('tight');
  expect(reply.reply).toContain('Possible, but tight.');
  expect(reply.reply).toContain('₹7,72,647');
});

test('skips sales guidance without affordability', () => {
  const inputs = { ...request.inputs, expected_monthly_sales: null };
  const reply = whatIfResponse({ ...scenario, inputs });
  expect(reply.result.status).toBeNull();
  expect(reply.reply).not.toMatch(/sell about|safer amount/);
});

test('shows a capped project and repeats multiple changed amounts', () => {
  const changes = { margin: 600000, monthly_fixed_cost: 8000, expected_monthly_sales: 1000000 };
  const reply = whatIfResponse({ ...scenario, changes });
  expect(reply.reply).toMatch(/^With savings of ₹6,00,000/);
  expect(reply.reply).toContain('Your costs would be ₹8,000 a month.');
  expect(reply.reply).toContain('You expect to sell ₹10,00,000 a month.');
  expect(reply.reply).toContain('Your savings are more than this scheme can use.');
  expect(reply.result.status).toBe('comfortable');
  expect(reply.reply).not.toContain('safer amount');
});
