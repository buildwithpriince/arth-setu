import { EARTH_RADIUS_KM, haversineKm } from './haversine.js';

/**
 * Pure-JS Haversine DBSCAN clustering.
 * Converts (lat, lon) to radians and uses epsRad = clusterRadiusKm / EARTH_RADIUS_KM.
 */
export function dbscanHaversine(points, { clusterRadiusKm = 1.2, minSamples = 2 } = {}) {
  if (!Array.isArray(points) || points.length === 0) return [];

  const epsRad = clusterRadiusKm / EARTH_RADIUS_KM;
  const epsKm = epsRad * EARTH_RADIUS_KM;
  const visited = new Uint8Array(points.length);
  const assigned = new Uint8Array(points.length);
  const clusters = [];

  const regionQuery = (idx) => {
    const p = points[idx];
    const neighbors = [];
    for (let j = 0; j < points.length; j += 1) {
      if (haversineKm(p.lat, p.lon, points[j].lat, points[j].lon) <= epsKm) {
        neighbors.push(j);
      }
    }
    return neighbors;
  };

  for (let i = 0; i < points.length; i += 1) {
    if (visited[i]) continue;
    visited[i] = 1;
    const neighbors = regionQuery(i);
    if (neighbors.length < minSamples) continue;

    const clusterIndices = [];
    const queue = [...neighbors];
    assigned[i] = 1;
    clusterIndices.push(i);

    while (queue.length > 0) {
      const curr = queue.shift();
      if (!visited[curr]) {
        visited[curr] = 1;
        const currNeighbors = regionQuery(curr);
        if (currNeighbors.length >= minSamples) {
          for (const n of currNeighbors) {
            if (!visited[n]) queue.push(n);
          }
        }
      }
      if (!assigned[curr]) {
        assigned[curr] = 1;
        clusterIndices.push(curr);
      }
    }

    const members = clusterIndices.map((idx) => points[idx]);
    const centerLat = members.reduce((sum, m) => sum + m.lat, 0) / members.length;
    const centerLon = members.reduce((sum, m) => sum + m.lon, 0) / members.length;
    const maxDistKm = members.reduce(
      (max, m) => Math.max(max, haversineKm(centerLat, centerLon, m.lat, m.lon)),
      0
    );

    clusters.push({
      cluster_id: `cluster_${clusters.length + 1}`,
      center_lat: Number(centerLat.toFixed(6)),
      center_lon: Number(centerLon.toFixed(6)),
      count: members.length,
      radius_m: Math.max(150, Math.round(maxDistKm * 1000)),
      members,
    });
  }

  return clusters;
}
