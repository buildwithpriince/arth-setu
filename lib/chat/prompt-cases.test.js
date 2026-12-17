import { expect, test } from 'vitest';
import cases from './prompt-cases.json';
import { aiOutputSchema, chatRequestSchema } from './shape.js';

test('contains each of the 23 numbered runbook cases once', () => {
  expect(cases.map(({ id }) => id)).toEqual(Array.from({ length: 23 }, (_, i) => i + 1));
  expect(new Set(cases.map(({ message }) => message)).size).toBe(23);
});

test.each(cases)('case $id has valid request data and expectations', (entry) => {
  expect(Object.keys(entry).sort()).toEqual([
    'checks', 'expected_changes', 'expected_kind', 'id', 'language', 'message',
  ]);
  expect(entry.message.trim()).not.toBe('');
  expect(chatRequestSchema.safeParse({
    language: entry.language,
    messages: [{ role: 'user', text: entry.message }],
    inputs: null,
    location: null,
  }).success).toBe(true);
  expect(aiOutputSchema.safeParse({
    kind: entry.expected_kind, text: '', changes: entry.expected_changes,
  }).success).toBe(true);
  expect(entry.checks).toEqual(expect.arrayContaining([expect.stringMatching(/^[a-z_]+$/)]));
  expect(entry.checks.every((check) => /^[a-z_]+$/.test(check))).toBe(true);
  expect(Object.keys(entry.expected_changes).length > 0).toBe(entry.expected_kind === 'what_if');
});
