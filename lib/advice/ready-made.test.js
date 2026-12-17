import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { getReadyMadeAdvice } from './ready-made.js';
import { AdviceShape } from './shape.js';
import { checkText, fillBlanks } from './check.js';

const SAMPLE_FACTS = {
  village_name: 'Por',
  block_name: 'Vadodara',
  own_money: '₹1,00,000',
  loan_amount: '₹9,00,000',
  daily_sales_needed: '₹2,100',
  scheme_name: 'Term Loan Scheme',
};

describe('ready-made advice (9 pairs)', () => {
  const businesses = ['dairy', 'retail', 'textiles'];
  const languages = ['en', 'hi', 'gu'];

  for (const business of businesses) {
    for (const language of languages) {
      it(`passes shape, checkText, and fillBlanks for ${business}/${language}`, () => {
        const advice = getReadyMadeAdvice(business, language);
        expect(AdviceShape.safeParse(advice).success).toBe(true);

        const texts = [
          advice.summary,
          ...advice.good_points,
          ...advice.weak_points,
          ...advice.chances,
          ...advice.risks,
          ...advice.next_steps,
        ];

        for (const text of texts) {
          const checked = checkText(text, SAMPLE_FACTS);
          expect(checked.ok, `${business}/${language}: ${checked.reason} in "${text}"`).toBe(true);
          const filled = fillBlanks(text, SAMPLE_FACTS);
          expect(filled.includes('{{')).toBe(false);
        }
      });
    }
  }
});

describe('messages/*/advice.json key parity', () => {
  it('has identical keys in en, hi, and gu', () => {
    const readKeys = (lang) => {
      const file = path.resolve(process.cwd(), 'messages', lang, 'advice.json');
      return Object.keys(JSON.parse(fs.readFileSync(file, 'utf8'))).sort();
    };
    const enKeys = readKeys('en');
    expect(enKeys.length).toBeGreaterThan(0);
    expect(readKeys('hi')).toEqual(enKeys);
    expect(readKeys('gu')).toEqual(enKeys);
  });
});
