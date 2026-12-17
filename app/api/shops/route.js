import { getDb } from '@/lib/db';
import { classifyArea } from '@/lib/geo/classify';
import { dbscanHaversine } from '@/lib/geo/dbscan';
import { deduplicatePois, haversineKm, partitionByRadius } from '@/lib/geo/haversine';

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

function makeGeoHash(lat, lon, category) {
  return `${lat.toFixed(2)}_${lon.toFixed(2)}_${category}`;
}

function mapDbCategory(category) {
  if (['dairy', 'retail', 'textiles', 'mill', 'repair'].includes(category)) return category;
  if (category === 'kirana') return 'retail';
  if (category === 'tailoring') return 'textiles';
  if (category === 'agro' || category === 'flour_mill') return 'mill';
  if (category === 'repairs') return 'repair';
  return 'other';
}

async function tryGetDb() {
  try {
    return getDb();
  } catch {
    return null;
  }
}

function hasGeoData(row) {
  return Boolean(
    row && ((row.competitors_10km?.length || 0) > 0 || (row.demand_anchors_10km?.length || 0) > 0)
  );
}

async function getVillageInfo(db, villageCode) {
  const empty = { lat: null, lon: null, people_5km: null, people_10km: null, people_year: null };
  if (!db || !villageCode) return empty;
  try {
    const { data } = await db
      .from('villages')
      .select('lat, lon, people_5km, people_10km, people_year')
      .eq('village_code', villageCode)
      .maybeSingle();
    if (!data) return empty;
    return {
      lat: Number.isFinite(Number(data.lat)) ? Number(data.lat) : null,
      lon: Number.isFinite(Number(data.lon)) ? Number(data.lon) : null,
      people_5km: data.people_5km ?? null,
      people_10km: data.people_10km ?? null,
      people_year: data.people_year ?? null,
    };
  } catch {
    return empty;
  }
}

function formatResponse(payload, data_source, population = {}) {
  return {
    ...payload,
    people_5km: population.people_5km ?? null,
    people_10km: population.people_10km ?? null,
    people_year: population.people_year ?? null,
    data_source,
  };
}

function buildCacheResponse(row, userReportedCount, population) {
  const classification = classifyArea({
    competitors5km: row.competitors_5km || [],
    competitors10km: row.competitors_10km || [],
    demandAnchors10km: row.demand_anchors_10km || [],
    userReportedCount,
  });
  const ageMs = row.retrieved_at ? Date.now() - new Date(row.retrieved_at).getTime() : Infinity;
  const source = ageMs < CACHE_TTL_MS ? 'cached_fresh' : 'supabase_primary';
  return formatResponse(
    {
      geo_hash: row.geo_hash,
      region_label: row.region_label,
      category: row.category,
      lat: row.lat,
      lon: row.lon,
      competitors_5km: row.competitors_5km || [],
      competitors_10km: row.competitors_10km || [],
      demand_anchors_10km: row.demand_anchors_10km || [],
      clusters: row.clusters || [],
      osm_coverage_level: classification.osm_coverage_level,
      niche_classification: classification,
      retrieved_at: row.retrieved_at,
    },
    source,
    population
  );
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const rawLat = searchParams.get('lat');
  const rawLon = searchParams.get('lon');
  const category = (searchParams.get('category') || 'custom').toLowerCase();
  const villageCode = searchParams.get('village_code') || '';
  const regionLabel = searchParams.get('region_label') || villageCode || '';
  const userCountParam = searchParams.get('user_count');
  const userReportedCount = userCountParam !== null && userCountParam !== '' ? Number(userCountParam) : null;
  const refresh = searchParams.get('refresh') === '1';

  const db = await tryGetDb();
  const villageInfo = await getVillageInfo(db, villageCode);
  const lat = rawLat !== null && rawLat !== '' ? Number(rawLat) : villageInfo.lat;
  const lon = rawLon !== null && rawLon !== '' ? Number(rawLon) : villageInfo.lon;

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return Response.json({ error: 'lat and lon are required' }, { status: 400 });
  }

  const geoHash = makeGeoHash(lat, lon, category);

  // Tier 1: Supabase region_geo_cache (Primary)
  if (db) {
    const { data: cached } = await db
      .from('region_geo_cache')
      .select('*')
      .eq('geo_hash', geoHash)
      .maybeSingle();

    if (hasGeoData(cached)) {
      return Response.json(buildCacheResponse(cached, userReportedCount, villageInfo));
    }

    const { data: nearbyRows } = await db
      .from('region_geo_cache')
      .select('*')
      .eq('category', category)
      .gte('lat', lat - 0.03)
      .lte('lat', lat + 0.03)
      .gte('lon', lon - 0.03)
      .lte('lon', lon + 0.03)
      .order('retrieved_at', { ascending: false })
      .limit(5);

    const nearby = (nearbyRows || [])
      .filter((row) => hasGeoData(row) && haversineKm(lat, lon, row.lat, row.lon) <= 3)
      .sort((a, b) => haversineKm(lat, lon, a.lat, a.lon) - haversineKm(lat, lon, b.lat, b.lon))[0];

    if (nearby) {
      return Response.json(buildCacheResponse(nearby, userReportedCount, villageInfo));
    }

    // Tier 2: Supabase shops bounding-box + Haversine (Overture Maps & Foursquare)
    const dbCat = mapDbCategory(category);
    const cats = Array.from(new Set([category, dbCat]));
    const anchorCats = [
      'anchor_school',
      'anchor_health',
      'anchor_market',
      'anchor_clinic',
      'anchor_hospital',
      'anchor_marketplace',
      'school',
      'clinic',
      'hospital',
      'market',
    ];
    const [{ data: savedShops }, { data: savedAnchors }] = await Promise.all([
      db
        .from('shops')
        .select('osm_id, name, category, raw_type, lat, lon, confidence, source')
        .in('category', cats)
        .gte('lat', lat - 0.09)
        .lte('lat', lat + 0.09)
        .gte('lon', lon - 0.1)
        .lte('lon', lon + 0.1)
        .limit(500),
      db
        .from('shops')
        .select('osm_id, name, category, raw_type, lat, lon, confidence, source')
        .in('category', anchorCats)
        .gte('lat', lat - 0.09)
        .lte('lat', lat + 0.09)
        .gte('lon', lon - 0.1)
        .lte('lon', lon + 0.1)
        .limit(500),
    ]);

    const dedupedSavedShops = deduplicatePois(savedShops || []);
    const dedupedSavedAnchors = deduplicatePois(
      (savedAnchors || []).map((a) => ({
        ...a,
        kind: a.category.replace(/^anchor_/, ''),
        source: a.source || 'Overture Maps & Foursquare',
      }))
    );
    const { competitors_5km, competitors_10km } = partitionByRadius(dedupedSavedShops, lat, lon);
    const { competitors_10km: demand_anchors_10km } = partitionByRadius(dedupedSavedAnchors, lat, lon);

    if (competitors_10km.length > 0 || demand_anchors_10km.length > 0) {
      const clusters = dbscanHaversine(competitors_10km, { clusterRadiusKm: 1.2, minSamples: 2 });
      const classification = classifyArea({
        competitors5km: competitors_5km,
        competitors10km: competitors_10km,
        demandAnchors10km: demand_anchors_10km,
        userReportedCount,
      });
      return Response.json(
        formatResponse(
          {
            geo_hash: geoHash,
            region_label: regionLabel,
            category,
            lat,
            lon,
            competitors_5km,
            competitors_10km,
            demand_anchors_10km,
            clusters,
            osm_coverage_level: classification.osm_coverage_level,
            niche_classification: classification,
            retrieved_at: new Date().toISOString(),
          },
          'supabase_fallback',
          villageInfo
        )
      );
    }
  }

  // Empty Supabase response (no live Overpass calls)
  const emptyClassification = classifyArea({
    competitors5km: [],
    competitors10km: [],
    demandAnchors10km: [],
    userReportedCount,
  });
  return Response.json(
    formatResponse(
      {
        geo_hash: geoHash,
        region_label: regionLabel,
        category,
        lat,
        lon,
        competitors_5km: [],
        competitors_10km: [],
        demand_anchors_10km: [],
        clusters: [],
        osm_coverage_level: 'none',
        niche_classification: emptyClassification,
        retrieved_at: null,
      },
      'supabase_empty',
      villageInfo
    )
  );
}
