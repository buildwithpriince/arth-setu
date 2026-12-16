import { describe, expect, test } from 'vitest';
import sample from '@/contracts/chat.request.json';
import { chatRequestSchema } from './shape.js';

const question = { role: 'user', text: 'Tell me more' };
const beforeReport = { language: 'gu', messages: [question], inputs: null, location: null };

describe('chat request', () => {
  test('preserves the report context in the sample request', () => {
    expect(chatRequestSchema.parse(sample)).toEqual(sample);
  });

  test('accepts six messages and 500 characters before a report exists', () => {
    const messages = Array(6).fill({ ...question, text: 'x'.repeat(500) });
    expect(chatRequestSchema.parse({ ...beforeReport, messages }).messages).toEqual(messages);
  });

  test.each([
    { language: 'fr' },
    { messages: [] },
    { messages: Array(7).fill(question) },
    { messages: [{ ...question, role: 'assistant' }] },
    { messages: [{ ...question, role: 'system' }, question] },
    { messages: [{ ...question, text: 'x'.repeat(501) }] },
    { inputs: [] },
    { location: [] },
    { inputs: { ...sample.inputs, margin: 999 } },
    { inputs: { ...sample.inputs, monthly_fixed_cost: null } },
  ])('refuses an invalid request (%j)', (override) => {
    expect(chatRequestSchema.safeParse({ ...beforeReport, ...override }).success).toBe(false);
  });
});
