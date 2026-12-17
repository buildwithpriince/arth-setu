import { describe, expect, it } from 'vitest';
import { deduplicatePois, haversineKm, partitionByRadius } from './haversine';

describe('haversine & deduplication', () => {
  it('places 4.9 km in 5 km ring and 5.1 km only in 10 km ring', () => {
    const center = { lat: 22.3072, lon: 73.1812 };
    // ~4.9 km north: 4.9 / 111.195 ≈ 0.04406 deg
    const nearPoi = { osm_id: 'node/1', lat: 22.3072 + 0.04406, lon: 73.1812 };
    // ~5.1 km north: 5.1 / 111.195 ≈ 0.04586 deg
    const midPoi = { osm_id: 'node/2', lat: 22.3072 + 0.04586, lon: 73.1812 };

    expect(haversineKm(center.lat, center.lon, nearPoi.lat, nearPoi.lon)).toBeLessThanOrEqual(5.0);
    expect(haversineKm(center.lat, center.lon, midPoi.lat, midPoi.lon)).toBeGreaterThan(5.0);

    const { competitors_5km, competitors_10km } = partitionByRadius([nearPoi, midPoi], center.lat, center.lon);
    expect(competitors_5km.map((p) => p.osm_id)).toEqual(['node/1']);
    expect(competitors_10km.map((p) => p.osm_id)).toEqual(['node/1', 'node/2']);
  });

  it('deduplicates identical osm_id and merges POIs within 25 m', () => {
    const pois = [
      { osm_id: 'node/10', lat: 22.3072, lon: 73.1812, name: 'Shop A' },
      { osm_id: 'node/10', lat: 22.3072, lon: 73.1812, name: 'Shop A dup' },
      // ~11 m away (0.0001 deg lat ≈ 11.1 m)
      { osm_id: 'way/20', lat: 22.3073, lon: 73.1812, name: 'Shop A building' },
      // ~200 m away
      { osm_id: 'node/30', lat: 22.3090, lon: 73.1812, name: 'Shop B' },
    ];

    const unique = deduplicatePois(pois);
    expect(unique).toHaveLength(2);
    expect(unique.map((p) => p.osm_id)).toEqual(['node/10', 'node/30']);
  });
});
