import { describe, it, expect, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const { buildReport } = await import('./index.js');

const SAMPLE_ARGS = {
  inputs: { category: 'dairy', language: 'en', margin: 100000 },
  plan: {
    own_contribution: 100000,
    loan_amount: 900000,
    scheme: { name: 'Term Loan Scheme' },
    sales_target: { minimum_daily_sales: 2100 },
    affordability: { status: 'comfortable', safer_loan_amount: 900000 },
  },
  compare: {},
  location: { village: { name: 'Por', block: 'Vadodara' }, radius_km: 10, people: { value: 99999 }, shops_on_map: { value: 2 } },
};

const VALID_AI_REPLY = {
  headline: 'Start dairy in {{village_name}} with {{loan_amount}}.',
  customers: 'About {{people_nearby}} people live within {{radius_km}} km.',
  chances: [{ title: 'Home delivery', why: 'Fresh milk sells daily.', first_step: 'Ask five families.' }],
  swot: {
    strengths: ['Steady milk demand in {{village_name}}.'],
    weaknesses: ['Milk spoils without cooling.'],
    opportunities: ['Sell curd to tea stalls in {{block_name}}.'],
    threats: ['Fodder prices rise in summer.'],
  },
  risks: [{ risk: 'Animal sickness', how_to_reduce: 'Keep a vet number ready.' }],
  competition: 'The map shows {{shops_nearby}} similar shops.',
  pricing: 'Ask three sellers before setting your price.',
  money: 'You can apply for {{loan_amount}}.',
  next_steps: ['Check fodder rates locally.'],
};

describe('buildReport with Gemini & fallback', () => {
  it('uses AI output when valid, sets meta.source="ai", and fills all blanks', async () => {
    const fakeAsk = vi.fn().mockResolvedValue(VALID_AI_REPLY);
    const report = await buildReport({ ...SAMPLE_ARGS, askFn: fakeAsk });

    expect(fakeAsk).toHaveBeenCalledTimes(1);
    expect(report.meta.source).toBe('ai');
    expect(report.advice.headline).toBe('Start dairy in Por with ₹9,00,000.');
    expect(JSON.stringify(report.advice).includes('{{')).toBe(false);
  });

  it('retries once on bad output then falls back to ready_made', async () => {
    const badReply = {
      ...VALID_AI_REPLY,
      headline: 'You need 50000 rupees to start.',
    };
    const fakeAsk = vi.fn().mockResolvedValue(badReply);
    const report = await buildReport({ ...SAMPLE_ARGS, askFn: fakeAsk });

    expect(fakeAsk).toHaveBeenCalledTimes(2);
    expect(report.meta.source).toBe('ready_made');
    expect(JSON.stringify(report.advice).includes('{{')).toBe(false);
  });

  it('falls back to ready_made when Gemini throws or times out', async () => {
    const fakeAsk = vi.fn().mockRejectedValue(new Error('Timeout'));
    const report = await buildReport({ ...SAMPLE_ARGS, askFn: fakeAsk });

    expect(fakeAsk).toHaveBeenCalledTimes(2);
    expect(report.meta.source).toBe('ready_made');
  });

  it.each([
    'Ask about PMEGP pmegp subsidy.',
    'Homes within a radius of km.',
    'Homes within {{radius_km}} need clothes.',
    'You have {own_money}.',
    'You have own_money.',
  ])('rejects a lost number: %s', async (headline) => {
    const fakeAsk = vi.fn().mockResolvedValue({ ...VALID_AI_REPLY, headline });
    const report = await buildReport({ ...SAMPLE_ARGS, askFn: fakeAsk });
    expect(report.meta.source).toBe('ready_made');
    expect(fakeAsk.mock.calls[1][0].prompt).toContain('was rejected');
  });

  it('writes the money and shop lines itself, so the AI cannot invent them', async () => {
    const fakeAsk = vi.fn().mockResolvedValue({
      ...VALID_AI_REPLY, competition: 'Some people already sell milk here.', money: 'You need own money and a loan amount.',
    });
    const { meta, advice } = await buildReport({ ...SAMPLE_ARGS, askFn: fakeAsk });
    expect(meta.source).toBe('ai');
    expect(advice.competition).toContain('The map shows at least 2');
    expect(advice.money).toContain('₹9,00,000');
  });
});
