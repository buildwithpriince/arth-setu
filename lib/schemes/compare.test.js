import { expect, test } from 'vitest';
import request from '@/contracts/compare.request.json';
import response from '@/contracts/compare.response.json';
import { givenOption } from './compare.js';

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
