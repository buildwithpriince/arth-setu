import { expect, test } from 'vitest';
import report from '@/contracts/report.response.json';
import messages from '@/messages/en/chat.json';
import { getReadyAnswer } from './ready-made.js';

test('daily sales come from the report in rupees per day and month', () => {
  expect(getReadyAnswer('daily_sales', report)).toEqual({
    messageKey: 'ready_daily_sales', values: { daily: '₹5,175', monthly: '₹1,34,549' },
  });
});

test('the sample safer amount comes with the status', () => {
  expect(getReadyAnswer('safer_loan', report)).toMatchObject({
    messageKey: 'ready_status_tight',
    details: [{ messageKey: 'ready_safer_amount', values: { amount: '₹7,72,647' } }],
  });
});

test.each([['comfortable', 700000], ['tight', 900000], ['not_affordable', 950000]])(
  'omits the safer amount for status %s and amount %i',
  (status, safer_loan_amount) => {
    const finance = { ...report.finance, affordability: { status, safer_loan_amount } };
    expect(getReadyAnswer('safer_loan', { finance })).toEqual({
      messageKey: `ready_status_${status}`, values: {},
    });
  },
);

test('a zero safer amount is a value and missing expected sales asks for input', () => {
  const finance = { ...report.finance, affordability: { status: 'not_affordable', safer_loan_amount: 0 } };
  expect(getReadyAnswer('safer_loan', { finance }).details[0].values.amount).toBe('₹0');
  expect(getReadyAnswer('safer_loan', { finance: { ...finance, affordability: null } }).messageKey)
    .toBe('ready_add_expected_sales');
});

test('payment time explains the interest-only quarters before regular payments', () => {
  expect(getReadyAnswer('payment_time', report)).toEqual({
    messageKey: 'ready_interest_payment', values: { quarters: 2, amount: '₹18,000' },
    details: [{ messageKey: 'ready_regular_payment', values: { amount: '₹44,729' } }],
  });
});

test('explains when interest is added and handles no interest-only time', () => {
  const finance = { ...report.finance, interest_only_mode: 'capitalise' };
  expect(getReadyAnswer('payment_time', { finance }).messageKey).toBe('ready_interest_added');
  const scheme = { ...finance.scheme, interest_only_quarters: 0 };
  expect(getReadyAnswer('payment_time', { finance: { ...finance, scheme } }).messageKey)
    .toBe('ready_regular_payment');
});

test('shows each comparison option in order and keeps its reason codes', () => {
  const comparison = getReadyAnswer('compare_schemes', report);
  expect(comparison.details.filter((line) => line.messageKey === 'ready_scheme_amounts')
    .map((line) => line.values)).toEqual([
    { name: 'Term Loan Scheme', own: '₹1,00,000', payment: '₹44,729', total: '₹12,98,965' },
    { name: 'PM Mudra Loan', own: '₹2,00,000', payment: '₹47,238', total: '₹14,29,710' },
    { name: 'PMEGP', own: '₹1,00,000', payment: '₹36,360', total: '₹10,84,359' },
  ]);
  expect(comparison.details.flatMap((line) => line.code ?? []))
    .toEqual(report.comparison.options.flatMap((option) => option.reasons));
  expect(JSON.stringify(comparison)).not.toMatch(/best|winner|ranking/i);
});

test('shows the partial map count and keeps missing and zero counts distinct', () => {
  expect(getReadyAnswer('nearby_shops', report)).toEqual({
    messageKey: 'ready_shops_map', values: { count: 2, radius: 10 },
  });
  const location = { ...report.location, shops_on_map: { value: 0 }, shops_user_count: { value: 0 } };
  expect(getReadyAnswer('nearby_shops', { location })).toEqual({
    messageKey: 'ready_shops_map_zero', values: { count: 0, radius: 10 },
    details: [{ messageKey: 'ready_shops_counted', values: { count: 0 } }],
  });
  location.shops_on_map = { value: null };
  expect(getReadyAnswer('nearby_shops', { location }).messageKey).toBe('ready_shops_missing');
});

test('uses the report daily target for the next step', () => {
  expect(getReadyAnswer('next_steps', report)).toEqual({
    messageKey: 'ready_next_steps', values: { daily: '₹5,175' },
  });
});

test.each([
  ['daily_sales', 'ready_add_costs', 'ready_term_sales'],
  ['safer_loan', 'ready_add_costs', 'ready_term_yearly_interest'],
  ['payment_time', 'ready_interest_payment', 'ready_term_interest_time'],
  ['compare_schemes', 'ready_compare', 'ready_term_regular_payment'],
  ['nearby_shops', 'ready_shops_map', 'ready_term_stock'],
  ['next_steps', 'ready_add_costs', 'ready_term_own_money'],
])('%s works before a report and when sales are skipped', (id, skippedKey, generalKey) => {
  const finance = { ...report.finance, sales_target: null, affordability: null };
  expect(getReadyAnswer(id, { ...report, finance }).messageKey).toBe(skippedKey);
  expect(getReadyAnswer(id, null)).toEqual({
    messageKey: generalKey, values: {}, details: [{ messageKey: 'ready_report_missing', values: {} }],
  });
  expect(messages[generalKey].split(/\s+/).length).toBeLessThan(12);
  for (const version of [report, null, { ...report, finance }]) {
    const reply = getReadyAnswer(id, version);
    for (const entry of [reply, ...(reply.details ?? [])]) expect(messages[entry.messageKey]).toBeTruthy();
  }
});
