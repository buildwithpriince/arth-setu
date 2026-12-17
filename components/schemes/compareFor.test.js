import { describe, expect, it } from 'vitest';
import expected from '@/contracts/compare.response.json';
import { compareFor } from './compareFor';

const CHOICES = { special_group: false, bank_rate_percent: 12 };
const compare = (answers, choices = CHOICES) => compareFor(answers, choices).options;

describe('schemes follow the answers', () => {
  it('matches the agreed example for tailoring with 1,00,000 saved', () => {
    expect(compareFor({ margin: 100000, category: 'textiles', activity: 'make' }, CHOICES)).toEqual(expected);
  });

  it('changes every loan when the savings change', () => {
    const small = compare({ margin: 50000, category: 'dairy', activity: 'make' });
    expect(small.map((option) => option.loan_amount)).toEqual([450000, 400000, 325000]);
  });

  it('warns a shop that only sells about PMEGP', () => {
    const [, , pmegp] = compare({ margin: 20000, category: 'retail', activity: 'sell' });
    expect(pmegp).toMatchObject({ fit: 'unlikely', loan_amount: 130000 });
  });

  it.each(['repair', 'other'])('gives %s the service limit without the selling warning', (category) => {
    const [, , pmegp] = compare({ margin: 300000, category, activity: undefined });
    // Help is 25% of 20,00,000, not of the full 30,00,000.
    expect(pmegp).toMatchObject({ fit: 'check', government_help: 500000 });
    expect(pmegp.reasons).not.toContain('PMEGP_SELLING_ONLY_LIMITED');
    expect(pmegp.reasons).toContain('PMEGP_CLASS_8_NEEDED');
  });

  it('lowers the PMEGP loan for a special group', () => {
    const answers = { margin: 100000, category: 'dairy', activity: 'make' };
    expect(compare(answers, { ...CHOICES, special_group: true })[2].loan_amount).toBe(600000);
  });
});
