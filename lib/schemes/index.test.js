import { expect, test } from 'vitest';
import { POST } from '@/app/api/finance/compare/route.js';
import request from '@/contracts/compare.request.json';
import response from '@/contracts/compare.response.json';
import { compareSchemes } from './index.js';

const post = (body) => POST(new Request('http://localhost/api/finance/compare', {
  method: 'POST', body,
}));

test('comparison and route match the sample exactly', async () => {
  expect(compareSchemes(request)).toEqual(response);
  const result = await post(JSON.stringify(request));
  expect(result.status).toBe(200);
  expect(await result.json()).toEqual(response);
});

test.each([
  [500000, 'dairy', 'make', [22365, 29083, 18180], 'check'],
  [120000, 'retail', 'sell', [10801, 6980, 4363], 'unlikely'],
])('compares a %i project in the order shown in the PRD', (project_cost, category, activity, payments, fit) => {
  const options = compareSchemes({ ...request, project_cost, category, activity }).options;
  expect(options.map((option) => option.quarterly_instalment)).toEqual(payments);
  expect(options[2].fit).toBe(fit);
});

test.each([0, 6.55, 100, undefined])('accepts bank rate %s', async (bank_rate_percent) => {
  const result = await post(JSON.stringify({ ...request, bank_rate_percent }));
  expect(result.status).toBe(200);
  expect((await result.json()).options[1].annual_rate_percent).toBe(bank_rate_percent ?? 12);
});

test('accepts the other business category with the same project and activity', async () => {
  const result = await post(JSON.stringify({ ...request, category: 'other' }));
  expect(result.status).toBe(200);
  expect(await result.json()).toEqual(response);
});

test.each([
  { project_cost: 0 }, { project_cost: 5000001 }, { margin: 999 },
  { category: 'unknown' }, { activity: 'other' }, { special_group: 'false' },
  { bank_rate_percent: -1 }, { bank_rate_percent: 101 }, { bank_rate_percent: 6.555 },
])('rejects invalid input %j', async (override) => {
  expect((await post(JSON.stringify({ ...request, ...override }))).status).toBe(400);
});

test('rejects malformed JSON', async () => {
  expect((await post('{')).status).toBe(400);
});
