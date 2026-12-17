import { describe, expect, it } from 'vitest';
import { exampleSplit } from './budget-examples.js';

describe('how each business uses 10,00,000', () => {
  it.each([
    ['dairy', 125000, 875000],
    ['textiles', 314721, 685279],
    ['mill', 0, 1000000],
    ['repair', 105960, 894040],
    ['retail', 600000, 400000],
  ])('%s', (category, running, setup) => {
    expect(exampleSplit(category, 1000000)).toMatchObject({ working_capital: running, equipment_and_setup: setup });
  });

  it('always adds up to the whole project', () => {
    for (const cost of [100000, 120010, 333333, 5000000]) {
      const split = exampleSplit('textiles', cost);
      expect(split.working_capital + split.equipment_and_setup).toBe(cost);
    }
  });

  it('gives nothing when we have no official example', () => {
    expect(exampleSplit('other', 1000000)).toBeNull();
  });
});
