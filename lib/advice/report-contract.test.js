import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

vi.mock('server-only', () => ({}));

const { POST } = await import('../../app/api/report/route.js');

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8'));
}

describe('POST /api/report contract test', () => {
  it('accepts contracts/report.request.json and matches contracts/report.response.json keys', async () => {
    const reqBody = readJson('contracts/report.request.json');
    const expected = readJson('contracts/report.response.json');

    const res = await POST(new Request('http://localhost/api/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reqBody),
    }));

    expect(res.status).toBe(200);
    const data = await res.json();

    expect(Object.keys(data).sort()).toEqual(Object.keys(expected).sort());
    expect(Object.keys(data.meta).sort()).toEqual(Object.keys(expected.meta).sort());
    expect(['ai', 'ready_made']).toContain(data.meta.source);
    expect(Object.keys(data.advice).sort()).toEqual(Object.keys(expected.advice).sort());
    expect(Object.keys(data.advice.swot).sort()).toEqual(Object.keys(expected.advice.swot).sort());
    expect(JSON.stringify(data.advice).includes('{{')).toBe(false);
  });

  it('uses real buildPlan: ₹10,000 margin gives ₹90,000 loan and handles skipped sales', async () => {
    const reqBody = {
      ...readJson('contracts/report.request.json'),
      margin: 10000,
      profit_per_100: null,
      monthly_fixed_cost: null,
      expected_monthly_sales: null,
    };

    const res = await POST(new Request('http://localhost/api/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reqBody),
    }));

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.finance.loan_amount).toBe(90000);
    expect(data.finance.sales_target).toBeNull();
    expect(JSON.stringify(data.advice).includes('{{')).toBe(false);
  });

  it('resolves any village_code from villages_vadodara.csv instead of hardcoding Por', async () => {
    const reqBody = {
      ...readJson('contracts/report.request.json'),
      village_code: '520307',
      shops_user_count: 4,
    };

    const res = await POST(new Request('http://localhost/api/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reqBody),
    }));

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.location.village.name).toBe('Achhala');
    expect(data.location.village.block).toBe('Chhota Udaipur');
    expect(data.location.shops_user_count.value).toBe(4);
  });

  it('refuses a village it does not know instead of using another one', async () => {
    const reqBody = { ...readJson('contracts/report.request.json'), village_code: '999999' };
    const ask = (body) => POST(new Request('http://localhost/api/report', { method: 'POST', body: JSON.stringify(body) }));
    expect((await ask(reqBody)).status).toBe(400);

    const found = await (await ask({ ...reqBody, village_name: 'Porbandar' })).json();
    expect(found.location.village.name).toBe('Porbandar');
    expect(found.location.people.value).toBeNull();
    expect(found.location.nearest_shops).toEqual([]);
  });
});
