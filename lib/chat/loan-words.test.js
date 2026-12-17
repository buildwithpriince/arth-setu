import { expect, test } from 'vitest';
import { loanWords } from './loan-words.js';

test.each([
  [0, 'zero rupees'],
  [900000, 'nine lakh rupees'],
  [123456, 'one lakh twenty-three thousand four hundred fifty-six rupees'],
  [4500000, 'forty-five lakh rupees'],
])('formats the verified amount %i using Indian number groups', (amount, words) => {
  expect(loanWords(amount)).toBe(words);
});
