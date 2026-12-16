import { expect, it } from 'vitest';
import { isLanguage, translate } from './translate.js';

const messages = {
  en: { start: 'Start', back: 'Back' },
  hi: { start: 'शुरू करें', back: '' },
  gu: {},
};

it('uses the chosen language', () => {
  expect(translate(messages, 'hi', 'start')).toBe('शुरू करें');
});

it('uses English when a line is missing or empty', () => {
  expect(translate(messages, 'gu', 'start')).toBe('Start');
  expect(translate(messages, 'hi', 'back')).toBe('Back');
});

it('shows the key when no language has the line', () => {
  expect(translate(messages, 'gu', 'unknown_line')).toBe('unknown_line');
});

it('fills the blanks, and leaves unknown ones visible', () => {
  const lines = { en: { sells: 'Sells {sales} in {place}' } };
  expect(translate(lines, 'en', 'sells', { sales: '₹500' })).toBe('Sells ₹500 in {place}');
});

it('accepts only our three languages', () => {
  expect(isLanguage('gu')).toBe(true);
  expect(isLanguage('fr')).toBe(false);
  expect(isLanguage(null)).toBe(false);
});
