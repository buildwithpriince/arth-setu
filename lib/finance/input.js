import { z } from 'zod';
import { SELLING_DAYS } from './sales.js';
import { MAX_SAVINGS, MIN_SAVINGS } from './schemes.js';

const SAVINGS_MESSAGE = 'Your own money must be a whole number from 1,000 to 1,00,00,000.';
const PROFIT_MESSAGE = 'Profit on every ₹100 must be more than 0 and at most 100.';
const COST_MESSAGE = 'Costs every month must be a whole number, 0 or more.';
const SALES_MESSAGE = 'Sales every month must be a whole number, 0 or more.';

// Limits from docs/CONTRACTS.md. Each field can also be checked alone, as planFields.margin.
export const planFields = {
  margin: z
    .number(SAVINGS_MESSAGE)
    .int(SAVINGS_MESSAGE)
    .min(MIN_SAVINGS, SAVINGS_MESSAGE)
    .max(MAX_SAVINGS, SAVINGS_MESSAGE),
  category: z.enum(Object.keys(SELLING_DAYS), 'Choose one of the six businesses.'),
  profit_per_100: z.number(PROFIT_MESSAGE).gt(0, PROFIT_MESSAGE).max(100, PROFIT_MESSAGE).nullish(),
  monthly_fixed_cost: z.number(COST_MESSAGE).int(COST_MESSAGE).min(0, COST_MESSAGE).nullish(),
  expected_monthly_sales: z.number(SALES_MESSAGE).int(SALES_MESSAGE).min(0, SALES_MESSAGE).nullish(),
  interest_only_mode: z.enum(['pay', 'capitalise'], 'Choose pay or capitalise.').default('pay'),
};

// == null is true for both null and undefined, but not for 0.
const bothOrNeither = (input) =>
  (input.profit_per_100 == null) === (input.monthly_fixed_cost == null);

export const planInput = z
  .object(planFields, 'Send the answers as JSON.')
  .refine(bothOrNeither, 'Give both the profit on every ₹100 and the costs every month, or neither.');
