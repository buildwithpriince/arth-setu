import { expect, test } from 'vitest';
import request from '@/contracts/compare.request.json';
import response from '@/contracts/compare.response.json';
import { givenOption, mudraOption, pmegpOption } from './compare.js';

test('the given scheme matches the contract', () => {
  expect(givenOption(request)).toEqual(response.options[0]);
});

test('the small given scheme applies the loan cap at its upper project limit', () => {
  const option = givenOption({ ...request, project_cost: 140000, margin: 14000 });
  expect(option).toMatchObject({
    name: 'Micro Finance Scheme', loan_amount: 125000, own_money: 15000,
    extra_cash_needed: 1000, annual_rate_percent: 6.5,
  });
});

test('bank options match the contract at 12 percent', () => {
  expect(mudraOption(request, 1200)).toEqual(response.options[1]);
  expect(pmegpOption(request, 1200)).toEqual(response.options[2]);
});

test.each([[50000, 0], [50001, 10000], [2000000, 1000000]])(
  'Mudra own money for a project of %i is %i',
  (project_cost, own_money) => {
    expect(mudraOption({ ...request, project_cost }, 1200).own_money).toBe(own_money);
  },
);

test('special PMEGP terms change both shares', () => {
  expect(pmegpOption({ ...request, special_group: true }, 1200)).toMatchObject({
    own_money: 50000, government_help: 350000, loan_amount: 600000,
  });
});

test.each([
  ['make', 1000000, false], ['make', 1000001, true],
  ['sell', 500000, false], ['sell', 500001, true],
])('%s project at %i has the expected education check', (activity, project_cost, expected) => {
  const option = pmegpOption({ ...request, activity, project_cost }, 1200);
  expect(option.reasons.includes('PMEGP_CLASS_8_NEEDED')).toBe(expected);
  expect(option.fit).toBe(activity === 'sell' ? 'unlikely' : 'check');
});

test('PMEGP help is limited to the eligible amount of a selling project', () => {
  expect(pmegpOption({ ...request, activity: 'sell', project_cost: 3000000 }, 1200)).toMatchObject({
    government_help: 500000, loan_amount: 2200000,
  });
});
