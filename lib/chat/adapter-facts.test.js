import { expect, test, vi } from 'vitest';
import { planFields } from '@/lib/finance/input.js';
import report from '@/contracts/report.response.json';
import en from '@/messages/en/chat.json';
import gu from '@/messages/gu/chat.json';
import { buildFacts } from '@/lib/advice/facts.js';
import { buildChatFacts } from './adapter-facts.js';

const context = { ...report, language: 'en', category: 'textiles' };

test('presents the sample report facts with rupees, labels and the actual search radius', () => {
  expect(buildChatFacts(context, buildFacts)).toEqual({
    village_name: 'Por', block_name: 'Vadodara', project_cost: '₹10,00,000', loan_amount: '₹9,00,000',
    scheme_name: 'Term Loan Scheme', own_money: '₹1,00,000', quarterly_payment: '₹44,729',
    daily_sales_needed: '₹5,175', monthly_sales_needed: '₹1,34,549', expected_monthly_sales: '₹1,40,000',
    safer_loan: '₹7,72,647', total_repayment: '₹11,98,965', yearly_interest: '8%',
    interest_only_time: 'Interest-only time for 2 payments', status_label: 'Possible, but tight.',
    people_nearby: '99,999', shops_on_map: 'At least 2 on the map within 10 km. The map can miss shops.',
    payment_label: 'Payment every 3 months', keep_label: 'What you keep from every ₹100 sold',
    business_item: 'blouses',
    radius_km: '10', shops_nearby: '2', repayment_status: 'tight', pmegp_subsidy: '₹2,50,000',
  });
});

test('keeps owner-provided values and omits missing and non-lower amounts', () => {
  const ownerFacts = vi.fn(() => ({ loan_amount: '₹9,00,000', safer_loan: '₹9,00,000' }));
  const finance = { ...context.finance, sales_target: null, affordability: { safer_loan_amount: 900000 } };
  const facts = buildChatFacts({ ...context, finance, location: null }, ownerFacts);
  expect(facts.loan_amount).toBe('₹9,00,000');
  expect(facts).not.toHaveProperty('village_name');
  expect(facts).not.toHaveProperty('daily_sales_needed');
  expect(facts).not.toHaveProperty('safer_loan');
  expect(ownerFacts).toHaveBeenCalledTimes(1);
});

test('uses English when a local fact label is missing', () => {
  const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
  try {
    expect(buildChatFacts({ language: 'missing-locale' }, buildFacts).payment_label).toBe(en.fact_payment);
    expect(warning).toHaveBeenCalledTimes(1);
  } finally {
    warning.mockRestore();
  }
});

test('uses the available Gujarati fact labels', () => {
  expect(buildChatFacts({ language: 'gu' }, buildFacts)).toMatchObject({
    payment_label: gu.fact_payment, keep_label: gu.fact_keep,
  });
});

test.each(planFields.category.options)('supplies an English business label for %s', (category) => {
  const key = `fact_business_${category}`;
  expect(en).toHaveProperty(key, expect.stringMatching(/\S/));
  expect(buildChatFacts({ category, language: 'en' }, buildFacts).business_item).toBe(en[key]);
});

test('uses the generic business label for an unknown category', () => {
  expect(buildChatFacts({ category: 'unknown', language: 'en' }, buildFacts).business_item).toBe(en.fact_business_other);
});
