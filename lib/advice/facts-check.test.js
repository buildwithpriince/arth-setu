import { describe, it, expect } from 'vitest';
import { buildFacts, formatInr } from './facts.js';
import { checkText, fillBlanks, BANNED_WORDS } from './check.js';

describe('buildFacts & formatInr', () => {
  it('formats Indian rupees and reads contract-aligned fields', () => {
    expect(formatInr(900000)).toBe('₹9,00,000');

    const facts = buildFacts({
      location: {
        village: { name: 'Por', block: 'Vadodara' },
        radius_km: 10,
        people: { value: 99999 },
        shops_on_map: { value: null },
      },
      finance: {
        own_contribution: 100000,
        project_cost: 1000000,
        loan_amount: 900000,
        quarterly_instalment: 44729,
        total_repayment: 1198965,
        scheme: { name: 'Term Loan Scheme', annual_rate_percent: 8 },
        sales_target: { minimum_daily_sales: 5175 },
        affordability: {
          status: 'tight',
          safer_loan_amount: 772647,
          expected_monthly_sales: 140000,
        },
      },
      comparison: {
        options: [{ id: 'pmegp', government_help: 250000 }],
      },
    });

    expect(facts.own_money).toBe('₹1,00,000');
    expect(facts.loan_amount).toBe('₹9,00,000');
    expect(facts.daily_sales_needed).toBe('₹5,175');
    expect(facts.expected_monthly_sales).toBe('₹1,40,000');
    expect(facts.safer_loan).toBe('₹7,72,647');
    expect(facts.pmegp_subsidy).toBe('₹2,50,000');
    expect(facts.yearly_interest).toBe('8%');
    expect('shops_nearby' in facts).toBe(false);
  });

  it('never calls the number the user counted a map count', () => {
    const facts = buildFacts({ location: { shops_on_map: { value: null }, shops_user_count: { value: 4 } } });
    expect(facts).toEqual({ shops_user_counted: '4' });
  });
});

describe('checkText & fillBlanks', () => {
  const facts = { loan_amount: '₹9,00,000', village_name: 'Por' };

  it('accepts valid text and does not false-positive on emi substrings', () => {
    expect(BANNED_WORDS.includes('emi')).toBe(true);
    expect(checkText('Remind the chemist about semi-annual checks.', facts).ok).toBe(true);
    expect(checkText('You can get {{loan_amount}} in {{village_name}}.', facts).ok).toBe(true);
  });

  it('rejects digits in English, Hindi, and Gujarati', () => {
    expect(checkText('You get 5000 rupees.', facts).ok).toBe(false);
    expect(checkText('आपको ५००० रुपये मिलेंगे।', facts).ok).toBe(false);
    expect(checkText('તમને ૫૦૦૦ રૂપિયા મળશે.', facts).ok).toBe(false);
  });

  it('rejects unknown blanks and banned words', () => {
    expect(checkText('You get {{secret_number}}.', facts).ok).toBe(false);
    expect(checkText('Your EMI is low.', facts).ok).toBe(false);
    expect(checkText('यह नौ लाख है।', facts).ok).toBe(false);
    expect(checkText('આ નવ લાખ છે.', facts).ok).toBe(false);
  });

  it('fills blanks cleanly without leaving {{', () => {
    const filled = fillBlanks('Loan: {{loan_amount}} in {{village_name}}.', facts);
    expect(filled).toBe('Loan: ₹9,00,000 in Por.');
    expect(filled.includes('{{')).toBe(false);
  });
});
