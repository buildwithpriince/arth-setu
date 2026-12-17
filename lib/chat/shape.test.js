import { describe, expect, test } from 'vitest';
import sample from '@/contracts/chat.request.json';
import { aiOutputSchema, chatRequestSchema, MAX_AI_TEXT_LENGTH } from './shape.js';

const question = { role: 'user', text: 'Tell me more' };
const beforeReport = { language: 'gu', messages: [question], inputs: null, location: null };

describe('chat request', () => {
  test('preserves the report context in the sample request', () => {
    expect(chatRequestSchema.parse(sample)).toEqual(sample);
  });

  test.each(['trade', 'sell'])('normalizes report activity %s to sell', (activity) => {
    const input = chatRequestSchema.parse({ ...sample, inputs: { ...sample.inputs, activity } });
    expect(input.inputs.activity).toBe('sell');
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

describe('AI output', () => {
  const output = { kind: 'answer', text: '', changes: {} };

  test.each(['answer', 'what_if', 'off_topic'])('accepts kind %s', (kind) => {
    expect(aiOutputSchema.parse({ ...output, kind }).kind).toBe(kind);
  });

  test('accepts finite proposed changes for later range checks', () => {
    const changes = { margin: -1, profit_per_100: 24.5, monthly_fixed_cost: 0, expected_monthly_sales: 140000 };
    expect(aiOutputSchema.parse({ ...output, changes }).changes).toEqual(changes);
  });

  test.each([
    { kind: 'error' },
    { text: 'x'.repeat(MAX_AI_TEXT_LENGTH + 1) },
    { changes: undefined },
    { changes: { loan_amount: 10 } },
    { changes: { margin: '200000' } },
    { changes: { margin: Infinity } },
    { changes: { margin: NaN } },
    { result: {} },
  ])('refuses invalid output (%j)', (override) => {
    expect(aiOutputSchema.safeParse({ ...output, ...override }).success).toBe(false);
  });
});
