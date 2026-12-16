import { z } from 'zod';
import { planFields } from '@/lib/finance/input.js';
import { MAX_PROJECT_COST } from '@/lib/finance/schemes.js';
import {
  DEFAULT_BANK_RATE_PERCENT, HUNDREDTHS_PER_PERCENT, MAX_BANK_RATE_PERCENT, MIN_BANK_RATE_PERCENT,
} from './rules.js';

export const compareInput = z.object({
  project_cost: z.number().int().positive().max(MAX_PROJECT_COST),
  margin: planFields.margin,
  category: planFields.category,
  activity: z.enum(['make', 'sell']),
  special_group: z.boolean(),
  bank_rate_percent: z.number().min(MIN_BANK_RATE_PERCENT).max(MAX_BANK_RATE_PERCENT)
    .multipleOf(1 / HUNDREDTHS_PER_PERCENT).default(DEFAULT_BANK_RATE_PERCENT),
});
