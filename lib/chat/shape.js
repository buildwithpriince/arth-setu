import { z } from 'zod';
import { planInput } from '@/lib/finance/input.js';

export const MAX_CHAT_MESSAGES = 6;
const MAX_MESSAGE_LENGTH = 500;
const languages = z.enum(['en', 'hi', 'gu']);

const reportInputs = planInput.safeExtend({
  language: languages.optional(),
  village_code: z.string().optional(),
  activity: z.enum(['make', 'sell']).optional(),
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
