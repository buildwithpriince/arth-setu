import { z } from 'zod';
import { planInput } from '@/lib/finance/input.js';
import { MAX_CHAT_MESSAGES, MAX_MESSAGE_LENGTH } from './history.js';

export const MAX_AI_TEXT_LENGTH = 500;
const languages = z.enum(['en', 'hi', 'gu']);
const reportActivity = z.enum(['make', 'sell', 'trade'])
  .transform((activity) => activity === 'trade' ? 'sell' : activity);

const reportInputs = planInput.safeExtend({
  language: languages.optional(),
  village_code: z.string().optional(),
  activity: reportActivity.optional(),
  radius_km: z.literal([5, 10]).optional(),
  shops_user_count: z.number().int().nullable().optional(),
});

const message = z.object({
  role: z.enum(['user', 'assistant']),
  text: z.string().max(MAX_MESSAGE_LENGTH),
});

export const chatRequestSchema = z.object({
  language: languages,
  messages: z.array(message).min(1).max(MAX_CHAT_MESSAGES)
    .refine((messages) => messages.at(-1)?.role === 'user', 'The last message must be from you.'),
  inputs: reportInputs.nullable(),
  location: z.record(z.string(), z.unknown()).nullable(),
});

const changeNumber = z.number().finite().optional();

export const aiOutputSchema = z.strictObject({
  kind: z.enum(['answer', 'what_if', 'off_topic']),
  text: z.string().max(MAX_AI_TEXT_LENGTH),
  changes: z.strictObject({
    margin: changeNumber,
    profit_per_100: changeNumber,
    monthly_fixed_cost: changeNumber,
    expected_monthly_sales: changeNumber,
  }),
});
