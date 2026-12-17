import { describe, it, expect } from 'vitest';
import { getReadyMadeAdvice } from './ready-made.js';
import { AdviceShape } from './shape.js';
import { checkText, fillBlanks } from './check.js';

const FULL_FACTS = {
  village_name: 'Por',
  block_name: 'Vadodara',
  radius_km: '10',
  people_nearby: '99,999',
  shops_nearby: '2',
  own_money: '₹1,00,000',
  loan_amount: '₹9,00,000',
  safer_loan: '₹7,72,647',
  daily_sales_needed: '₹5,175',
  scheme_name: 'Term Loan Scheme',
  pmegp_subsidy: '₹2,50,000',
};

function collectAllStrings(advice) {
  return [
    advice.headline,
    advice.customers,
    ...advice.chances.flatMap((c) => [c.title, c.why, c.first_step]),
    ...advice.swot.strengths,
    ...advice.swot.weaknesses,
    ...advice.swot.opportunities,
    ...advice.swot.threats,
    ...advice.risks.flatMap((r) => [r.risk, r.how_to_reduce]),
    advice.competition,
    advice.pricing,
    advice.money,
    ...advice.next_steps,
  ];
}

describe('ready-made advice (18 pairs: 6 businesses x 3 languages)', () => {
  for (const business of ['dairy', 'retail', 'textiles', 'mill', 'repair', 'other']) {
    for (const language of ['en', 'hi', 'gu']) {
      it(`passes shape, checkText, and fillBlanks for ${business}/${language}`, () => {
        const advice = getReadyMadeAdvice(business, language, FULL_FACTS);
        expect(AdviceShape.safeParse(advice).success).toBe(true);

        for (const text of collectAllStrings(advice)) {
          const checked = checkText(text, FULL_FACTS);
          expect(checked.ok, `${business}/${language}: ${checked.reason} in "${text}"`).toBe(true);
          expect(fillBlanks(text, FULL_FACTS).includes('{{')).toBe(false);
        }
      });

      it(`leaves no raw {{blanks}} when optional facts are missing (${business}/${language})`, () => {
        const minimalFacts = { village_name: 'Por', loan_amount: '₹90,000', scheme_name: 'Micro Finance Scheme' };
        const advice = getReadyMadeAdvice(business, language, minimalFacts);
        for (const text of collectAllStrings(advice)) {
          expect(fillBlanks(text, minimalFacts).includes('{{')).toBe(false);
        }
      });
    }
  }
});
