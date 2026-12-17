import { describe, expect, it } from 'vitest';
import { dbscanHaversine } from './dbscan';

describe('dbscanHaversine', () => {
  it('clusters dense Gujarat market hubs and leaves isolated shops out', () => {
    const points = [
      // Vadodara market cluster (~300m apart)
      { osm_id: 'node/1', lat: 22.3072, lon: 73.1812 },
      { osm_id: 'node/2', lat: 22.3090, lon: 73.1825 },
      { osm_id: 'node/3', lat: 22.3080, lon: 73.1800 },
      // Isolated shop ~8 km away
      { osm_id: 'node/4', lat: 22.3800, lon: 73.1812 },
    ];

    const clusters = dbscanHaversine(points, { clusterRadiusKm: 1.2, minSamples: 2 });
    expect(clusters).toHaveLength(1);
    expect(clusters[0].count).toBe(3);
    expect(clusters[0].radius_m).toBeGreaterThanOrEqual(150);
  });
});
