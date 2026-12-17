import { describe, expect, it } from 'vitest';
import { POST } from '@/app/api/finance/plan/route.js';
import request from '@/contracts/finance-plan.request.json';
import sample from '@/contracts/finance-plan.response.json';
import demoCases from '@/data/demo-cases.json';
import { buildPlan } from './index.js';
import { planInput } from './input.js';

describe('buildPlan', () => {
  it('matches the agreed sample exactly', () => {
    expect(buildPlan(request)).toEqual(sample);
  });

  it.each(demoCases)('gives $name the result $expected_result', (demo) => {
    expect(buildPlan(demo.inputs).affordability.status).toBe(demo.expected_result);
  });

  it('leaves out the sales parts without profit and costs', () => {
    const plan = buildPlan({ margin: 100000, category: 'dairy' });
    expect(plan).toMatchObject({ sales_target: null, affordability: null, budget_split: null });
    expect(plan.loan_amount).toBe(900000);
  });

  it('uses comfortable sales for the budget without expected sales', () => {
    const plan = buildPlan({ ...request, expected_monthly_sales: undefined });
    expect(plan.affordability).toBeNull();
    // 80% of 1,53,186 for stock, and 3 months of 12,000.
    expect(plan.budget_split.working_capital).toBe(158549);
  });

  it('treats expected sales of 0 as a real answer', () => {
    const plan = buildPlan({ ...request, expected_monthly_sales: 0 });
    expect(plan.affordability.status).toBe('not_affordable');
  });

  it('warns when running money is more than the whole project', () => {
    const plan = buildPlan({ ...request, margin: 10000 });
    expect(plan.warnings).toEqual(['WORKING_CAPITAL_EXCEEDS_PROJECT']);
  });
});

async function send(body) {
  const text = typeof body === 'string' ? body : JSON.stringify(body);
  const reply = await POST(new Request('http://test', { method: 'POST', body: text }));
  return { status: reply.status, body: await reply.json() };
}

describe('POST /api/finance/plan', () => {
  it('returns the agreed sample', async () => {
    expect(await send(request)).toEqual({ status: 200, body: sample });
  });

  it.each([
    ['savings too small', { margin: 999 }],
    ['savings too big', { margin: 10000001 }],
    ['savings not whole', { margin: 1000.5 }],
    ['savings as text', { margin: '100000' }],
    ['unknown business', { category: 'fishing' }],
    ['profit of 0', { profit_per_100: 0 }],
    ['profit above 100', { profit_per_100: 101 }],
    ['negative costs', { monthly_fixed_cost: -1 }],
    ['profit without costs', { monthly_fixed_cost: null }],
    ['unknown mode', { interest_only_mode: 'skip' }],
  ])('refuses %s', async (_name, change) => {
    const { status, body } = await send({ ...request, ...change });
    expect(status).toBe(400);
    expect(body.error).toMatch(/^(Your own money|Profit|Costs|Choose|Give both)/);
  });

  it('refuses a body that is not JSON', async () => {
    expect(await send('hello')).toEqual({
      status: 400,
      body: { error: 'Send the answers as JSON.' },
    });
  });
});

it.each(['mill', 'repair', 'other'])('works out daily sales for %s over 26 days', (category) => {
  const input = planInput.parse({ margin: 50000, category, profit_per_100: 20, monthly_fixed_cost: 5000 });
  const { sales_target: target } = buildPlan(input);
  expect(target.selling_days).toBe(26);
  expect(target.minimum_daily_sales).toBe(Math.ceil(target.minimum_monthly_sales / 26));
});
