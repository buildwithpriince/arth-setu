import { describe, expect, it } from 'vitest';
import { villagesAround } from './around.js';

// 0.01 of a degree north is 1.11 km.
const CENTRE = { code: 'a', name: 'Centre', lat: 22, lon: 73 };
const place = (code, degreesNorth) => ({ code, name: code, lat: 22 + degreesNorth, lon: 73 });
const VILLAGES = [place('far', 0.2), place('eight', 0.08), CENTRE, place('two', 0.02), place('twelve', 0.12)];

describe('villagesAround', () => {
  const area = villagesAround(VILLAGES, CENTRE);

  it('counts the village itself and those inside each ring', () => {
    expect(area.within5).toBe(2);
    expect(area.within10).toBe(3);
  });

  it('lists the nearest first and leaves out the village itself', () => {
    expect(area.nearest.map((near) => near.name)).toEqual(['two', 'eight', 'twelve']);
    expect(area.nearest[0].km).toBeCloseTo(2.22);
  });

  it('works for a village with nothing around it', () => {
    expect(villagesAround([CENTRE], CENTRE)).toMatchObject({ within5: 1, within10: 1, nearest: [], dots: [] });
  });
});
