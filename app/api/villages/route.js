import { readAllPlaces, readVillages } from '@/components/home/villages';
import { getDb } from '@/lib/db';
import { haversineKm } from '@/lib/geo/haversine';

const PHOTON_SEARCH = 'https://photon.komoot.io/api/';
const NOMINATIM_SEARCH = 'https://nominatim.openstreetmap.org/search';
const USER_AGENT = 'ArthSetu-Geo/1.0';
const MAX_RESULTS = 10;

function normalizeVillage(row) {
  const village_code = String(row.village_code || row.code);
  return {
    village_code,
    code: village_code,
    name: row.name,
    block: row.block || '',
    // Only our own list is all Vadodara. For other places an empty district stays empty.
    district: row.district || (!row.source || row.source === 'census_2011' ? 'Vadodara' : ''),
    state: row.state || 'Gujarat',
    lat: Number(row.lat),
    lon: Number(row.lon),
    source: row.source || (row.kind ? 'openstreetmap' : 'census_2011'),
  };
}

const ALLOWED_PLACE_TYPES = new Set([
  'village',
  'hamlet',
  'town',
  'suburb',
  'neighbourhood',
  'locality',
  'quarter',
  'city_district',
  'municipality',
]);
const REJECTED_OSM_KEYS = new Set(['highway', 'building', 'amenity', 'shop', 'landuse']);

function cleanPlaceFields(rawBlock, rawDistrict) {
  let block = (rawBlock || '').trim();
  let district = (rawDistrict || '').trim();
  if (block && district && block.toLowerCase() === district.toLowerCase()) {
    block = '';
  }
  return { block, district };
}

function normalizeNominatimItem(item) {
  const addr = item.address || {};
  const cls = item.class || item.category || '';
  const type = item.type || '';
  if (REJECTED_OSM_KEYS.has(cls)) return null;
  if (cls && cls !== 'place' && cls !== 'boundary' && !ALLOWED_PLACE_TYPES.has(type)) return null;

  const name =
    addr.village ||
    addr.hamlet ||
    addr.suburb ||
    addr.neighbourhood ||
    addr.locality ||
    addr.quarter ||
    addr.town ||
    addr.city_district ||
    addr.city ||
    (item.display_name ? item.display_name.split(',')[0].trim() : 'Unknown');
  const { block, district } = cleanPlaceFields(
    addr.county || addr.subdistrict || '',
    addr.state_district || addr.district || addr.city || ''
  );
  const state = addr.state || 'India';
  const village_code = `osm_${item.osm_type || 'node'}_${item.osm_id}`;

  return {
    village_code,
    code: village_code,
    name,
    block,
    district,
    state,
    lat: Number(item.lat),
    lon: Number(item.lon),
    source: 'nominatim',
  };
}

async function tryGetDb() {
  try {
    return getDb();
  } catch {
    return null;
  }
}

async function searchLocal(db, q) {
  const start = q.toLowerCase();
  const ours = readAllPlaces().filter((v) => v.name.toLowerCase().startsWith(start)).map(normalizeVillage);
  if (!db) return ours;
  const { data, error } = await db
    .from('villages')
    .select('village_code, name, block, district, state, lat, lon, source')
    .ilike('name', `${start}%`)
    .limit(MAX_RESULTS);
  if (error) console.warn('The villages table could not be searched.', error.message);
  return [...ours, ...(data ?? []).map(normalizeVillage)];
}

async function searchPhoton(q) {
  const url = `${PHOTON_SEARCH}?q=${encodeURIComponent(q)}&bbox=68.1,20.1,74.5,24.7&limit=${MAX_RESULTS}`;
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) return [];
  const data = await res.json();
  const features = Array.isArray(data?.features) ? data.features : [];
  const qLower = q.trim().toLowerCase();

  const normalized = features
    .map((f) => {
      const p = f.properties || {};
      if (REJECTED_OSM_KEYS.has(p.osm_key)) return null;
      if (p.osm_key !== 'place' && !ALLOWED_PLACE_TYPES.has(p.osm_value)) return null;

      const coords = f.geometry?.coordinates || [];
      const lon = Number(coords[0]);
      const lat = Number(coords[1]);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
      const name =
        p.name ||
        p.village ||
        p.hamlet ||
        p.suburb ||
        p.neighbourhood ||
        p.locality ||
        p.town ||
        p.city ||
        '';
      if (!name) return null;
      const { block, district } = cleanPlaceFields(
        p.county || p.locality || '',
        p.state_district || p.district || p.city || ''
      );
      const village_code = `osm_${p.osm_type || 'N'}_${p.osm_id || `${lat.toFixed(4)}_${lon.toFixed(4)}`}`;
      return {
        village_code,
        code: village_code,
        name,
        block,
        district,
        state: p.state || 'Gujarat',
        lat,
        lon,
        source: 'photon_live',
      };
    })
    .filter(Boolean);

  // Rank exact matches first, then prefix matches, then others
  const exact = normalized.filter((v) => v.name.toLowerCase() === qLower);
  const prefix = normalized.filter((v) => v.name.toLowerCase() !== qLower && v.name.toLowerCase().startsWith(qLower));
  const rest = normalized.filter((v) => !v.name.toLowerCase().startsWith(qLower));
  return [...exact, ...prefix, ...rest];
}

async function searchNominatim(q) {
  const url = `${NOMINATIM_SEARCH}?q=${encodeURIComponent(`${q},India`)}&format=json&addressdetails=1&limit=5`;
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data.map(normalizeNominatimItem).filter(Boolean) : [];
}

// Two places with one name this close are the same village from two sources.
const SAME_PLACE_KM = 3;

function deduplicateVillages(list) {
  const out = [];
  for (const v of list) {
    const isSame = (other) => other.village_code === v.village_code
      || (other.name.toLowerCase() === v.name.toLowerCase() && haversineKm(v.lat, v.lon, other.lat, other.lon) <= SAME_PLACE_KM);
    if (!out.some(isSame)) out.push(v);
  }
  return out.slice(0, MAX_RESULTS);
}

// Only our own list, which is complete. Nothing is asked from or sent to another service.
function villagesNear(lat, lon, radiusKm) {
  return readVillages()
    .map(normalizeVillage)
    .map((v) => ({ ...v, distance_km: Number(haversineKm(lat, lon, v.lat, v.lon).toFixed(2)) }))
    .filter((v) => v.distance_km <= radiusKm)
    .sort((a, b) => a.distance_km - b.distance_km);
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q');
  const latParam = searchParams.get('lat');
  const lonParam = searchParams.get('lon');
  const radiusKm = Number(searchParams.get('radius_km') || 15);
  const db = await tryGetDb();

  if (latParam !== null && lonParam !== null) {
    const lat = Number(latParam);
    const lon = Number(lonParam);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return Response.json({ error: 'Invalid lat/lon' }, { status: 400 });
    }

    return Response.json({ villages: villagesNear(lat, lon, radiusKm) });
  }

  if (q !== null) {
    const trimmed = q.trim();
    if (!trimmed) return Response.json({ villages: [] });

    const local = deduplicateVillages(await searchLocal(db, trimmed));
    if (local.length >= MAX_RESULTS) {
      return Response.json({ villages: local });
    }

    let remote = await searchPhoton(trimmed).catch(() => []);
    if (remote.length === 0) {
      remote = await searchNominatim(trimmed).catch(() => []);
    }
    const merged = deduplicateVillages([...local, ...remote]);
    return Response.json({ villages: merged });
  }

  return Response.json({ villages: readVillages().slice(0, MAX_RESULTS).map(normalizeVillage) });
}
