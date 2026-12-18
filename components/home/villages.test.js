import { describe, expect, it } from 'vitest';
import { nearestVillages } from '@/components/start/answers';
import { readAllPlaces, readExtraPlaces, readVillages } from './villages';

describe('the places a person can choose', () => {
  it('has a position inside the district and its own code for every extra place', () => {
    const extra = readExtraPlaces();
    for (const place of extra) {
      expect(place.lat, place.name).toBeGreaterThan(21.7);
      expect(place.lat, place.name).toBeLessThan(22.8);
      expect(place.lon, place.name).toBeGreaterThan(72.8);
      expect(place.lon, place.name).toBeLessThan(74.3);
      expect(['town', 'area']).toContain(place.kind);
    }
    expect(new Set(readAllPlaces().map(({ code }) => code)).size).toBe(readAllPlaces().length);
  });

  it('keeps city areas out of the census list, so village counts do not grow', () => {
    expect(readVillages().some(({ name }) => name === 'Chhani')).toBe(false);
  });

  // Chhani and Undera were shown as Bajwa before this list had them.
  it.each([
    ['Chhani', 22.363, 73.168], ['Undera', 22.347, 73.131], ['Bajwa', 22.366, 73.14],
    ['Gotri', 22.315, 73.137], ['Alkapuri', 22.311, 73.174], ['Por', 22.139, 73.186],
  ])('puts %s first for a person standing there', (name, lat, lon) => {
    expect(nearestVillages(readAllPlaces(), { lat, lon })[0].village.name).toBe(name);
  });
});
