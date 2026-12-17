import { describe, it, expect, vi } from 'vitest';

// Mock server-only so Vitest can import lib/advice/index.js outside Next.js server
vi.mock('server-only', () => ({}));

const { buildReport } = await import('./index.js');

const SAMPLE_ARGS = {
  business: 'dairy',
  language: 'en',
  plan: {
    own_contribution: 100000,
    loan_amount: 900000,
    scheme: { name: 'Term Loan Scheme' },
    sales_target: { minimum_daily_sales: 2100 },
    affordability: { status: 'comfortable' },
  },
  compare: {},
  location: { village: { name: 'Por', block: 'Vadodara' } },
};

const VALID_AI_REPLY = {
  summary: 'Start dairy in {{village_name}} with {{loan_amount}}.',
  good_points: ['Steady milk demand in {{village_name}}.'],
  weak_points: ['Milk spoils without cooling.'],
  chances: ['Sell curd to tea stalls in {{block_name}}.'],
  risks: ['Fodder prices rise in summer.'],
  next_steps: ['Check fodder rates locally.'],
};

describe('buildReport with Gemini & fallback', () => {
  it('uses Gemini output when valid and fills all blanks', async () => {
    const fakeAsk = vi.fn().mockResolvedValue(VALID_AI_REPLY);
    const report = await buildReport({ ...SAMPLE_ARGS, askFn: fakeAsk });

    expect(fakeAsk).toHaveBeenCalledTimes(1);
    expect(report.source).toBe('gemini');
    expect(report.advice.summary).toBe('Start dairy in Por with ₹9,00,000.');
    expect(JSON.stringify(report.advice).includes('{{')).toBe(false);
  });

  it('retries once on bad output then falls back to ready_made', async () => {
    const badReply = {
      ...VALID_AI_REPLY,
      summary: 'You need 50000 rupees to start.', // contains digit
    };
    const fakeAsk = vi.fn().mockResolvedValue(badReply);
    const report = await buildReport({ ...SAMPLE_ARGS, askFn: fakeAsk });

    expect(fakeAsk).toHaveBeenCalledTimes(2);
    expect(report.source).toBe('ready_made');
    expect(JSON.stringify(report.advice).includes('{{')).toBe(false);
  });

  it('falls back to ready_made when Gemini throws or times out', async () => {
    const fakeAsk = vi.fn().mockRejectedValue(new Error('Timeout'));
    const report = await buildReport({ ...SAMPLE_ARGS, askFn: fakeAsk });

    expect(fakeAsk).toHaveBeenCalledTimes(2);
    expect(report.source).toBe('ready_made');
  });
});
