import { describe, expect, it, vi } from 'vitest';
import { dbscanHaversine } from './dbscan.js';
import { partitionByRadius } from './haversine.js';
import { readShopsInBox } from './shopsInBox.js';

const CHHANI = { lat: 22.36257, lon: 73.1713 };
const MOST_ROWS = 1000;

// A grid of shops from south to north, as the real table gave them.
function cityShops(howMany) {
  return Array.from({ length: howMany }, (_, i) => ({
    osm_id: `overture:${String(i).padStart(5, '0')}`,
    category: 'retail',
    lat: 22.28 + Math.floor(i / 50) * 0.002,
    lon: 73.1 + (i % 50) * 0.002,
  }));
}

// Like Supabase, it never gives more than 1000 rows at once.
function pretendDb(shops, failAt = Infinity) {
  const range = vi.fn(async (from, to) => (from >= failAt
    ? { data: null, count: null, error: { message: 'pretend' } }
    : { data: shops.slice(from, Math.min(to + 1, from + MOST_ROWS)), count: shops.length, error: null }));
  const query = { range };
  for (const name of ['select', 'in', 'gte', 'lte', 'order']) query[name] = () => query;
  return { from: () => query, range };
}

describe('reading every shop around a place', () => {
  it('finds the shops close to Chhani, behind the first 500 and the first 1000', async () => {
    const all = cityShops(2500);
    const near = (shops) => partitionByRadius(shops, CHHANI.lat, CHHANI.lon).competitors_5km.length;
    const found = await readShopsInBox(pretendDb(all), ['retail'], CHHANI);
    expect(found).toHaveLength(2500);
    expect(near(found)).toBe(near(all));
    expect(near(all.slice(0, 500))).toBeLessThan(near(all) / 10);
  });

  it('asks only once when everything fits on one page', async () => {
    const db = pretendDb(cityShops(40));
    expect(await readShopsInBox(db, ['retail'], CHHANI)).toHaveLength(40);
    expect(db.range).toHaveBeenCalledTimes(1);
  });

  it('gives an empty list when there are no shops', async () => {
    expect(await readShopsInBox(pretendDb([]), ['retail'], CHHANI)).toEqual([]);
  });

  it('fails instead of giving a part of the shops', async () => {
    await expect(readShopsInBox(pretendDb(cityShops(2500), 1000), ['retail'], CHHANI)).rejects.toThrow('pretend');
  });

  it('groups a whole city fast enough for one request', () => {
    const start = Date.now();
    dbscanHaversine(cityShops(2500), { clusterRadiusKm: 1.2, minSamples: 2 });
    expect(Date.now() - start).toBeLessThan(3000);
  });
});
