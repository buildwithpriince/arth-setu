export const EARTH_RADIUS_KM = 6371.0088;
const PROXIMITY_MERGE_KM = 0.025; // 25 m

const toRad = (deg) => (deg * Math.PI) / 180;

/** Exact Haversine distance in kilometers between two WGS84 points. */
export function haversineKm(lat1, lon1, lat2, lon2) {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Deduplicate POIs by osm_id and merge spatial duplicates within 25 m. */
export function deduplicatePois(pois) {
  const seenIds = new Set();
  const unique = [];

  for (const poi of pois) {
    if (!Number.isFinite(poi?.lat) || !Number.isFinite(poi?.lon)) continue;
    const key = poi.osm_id || `${poi.osm_type || 'node'}/${poi.id}`;
    if (seenIds.has(key)) continue;

    const isNearExisting = unique.some(
      (existing) => haversineKm(existing.lat, existing.lon, poi.lat, poi.lon) < PROXIMITY_MERGE_KM
    );
    if (isNearExisting) continue;

    seenIds.add(key);
    unique.push({ ...poi, osm_id: key });
  }

  return unique;
}

/** Attach distance_km and partition POIs into 5 km and 10 km Haversine rings. */
export function partitionByRadius(pois, centerLat, centerLon) {
  const withDistance = pois
    .map((poi) => ({
      ...poi,
      distance_km: Number(haversineKm(centerLat, centerLon, poi.lat, poi.lon).toFixed(3)),
    }))
    .sort((a, b) => a.distance_km - b.distance_km);

  const competitors_5km = withDistance.filter((p) => p.distance_km <= 5.0);
  const competitors_10km = withDistance.filter((p) => p.distance_km <= 10.0);
  return { competitors_5km, competitors_10km };
}
