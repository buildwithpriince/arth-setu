import { readVillages } from '@/components/home/villages';
import { getDb } from '@/lib/db';
import { haversineKm } from '@/lib/geo/haversine';

const PHOTON_SEARCH = 'https://photon.komoot.io/api/';
const NOMINATIM_SEARCH = 'https://nominatim.openstreetmap.org/search';
const NOMINATIM_REVERSE = 'https://nominatim.openstreetmap.org/reverse';
const USER_AGENT = 'ArthSetu-Geo/1.0';
const MAX_RESULTS = 10;

function normalizeVillage(row) {
  const village_code = String(row.village_code || row.code);
  return {
    village_code,
    code: village_code,
    name: row.name,
    block: row.block || '',
    district: row.district || 'Vadodara',
    state: row.state || 'Gujarat',
    lat: Number(row.lat),
    lon: Number(row.lon),
    source: row.source || 'census_2011',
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

async function upsertVillages(db, rows) {
  if (!db || rows.length === 0) return;
  const payload = rows.map((r) => ({
    village_code: r.village_code,
    name: r.name,
    block: r.block || '',
    district: r.district || '',
    state: r.state || 'India',
    lat: r.lat,
    lon: r.lon,
    source: r.source || 'nominatim',
  }));
  await db.from('villages').upsert(payload, { onConflict: 'village_code' });
}

async function searchLocal(db, q) {
  const prefix = `${q.trim().toLowerCase()}%`;
  if (db) {
    const { data, error } = await db
      .from('villages')
      .select('village_code, name, block, district, state, lat, lon, source')
      .ilike('name', prefix)
      .limit(MAX_RESULTS);
    if (!error && Array.isArray(data) && data.length > 0) {
      return data.map(normalizeVillage);
    }
  }
  const csv = readVillages();
  const qLower = q.trim().toLowerCase();
  return csv
    .filter((v) => v.name.toLowerCase().startsWith(qLower))
    .slice(0, MAX_RESULTS)
    .map(normalizeVillage);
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

async function reverseNominatim(lat, lon) {
  const url = `${NOMINATIM_REVERSE}?lat=${lat}&lon=${lon}&format=json&addressdetails=1`;
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) return null;
  const data = await res.json();
  if (!data || !data.lat || !data.lon) return null;
  return normalizeNominatimItem(data);
}

function deduplicateVillages(list) {
  const seenCodes = new Set();
  const seenNames = new Set();
  const out = [];
  for (const v of list) {
    const codeKey = String(v.village_code || v.code || '');
    const nameKey = `${v.name.toLowerCase()}|${v.district.toLowerCase()}`;
    if (seenCodes.has(codeKey) || seenNames.has(nameKey)) continue;
    seenCodes.add(codeKey);
    seenNames.add(nameKey);
    out.push(v);
    if (out.length >= MAX_RESULTS) break;
  }
  return out;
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

    let pool = [];
    if (db) {
      const dLat = radiusKm / 111;
      const dLon = radiusKm / (111 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
      const { data } = await db
        .from('villages')
        .select('village_code, name, block, district, state, lat, lon, source')
        .gte('lat', lat - dLat)
        .lte('lat', lat + dLat)
        .gte('lon', lon - dLon)
        .lte('lon', lon + dLon)
        .limit(2000);
      if (Array.isArray(data) && data.length > 0) pool = data.map(normalizeVillage);
    }
    if (pool.length === 0) {
      pool = readVillages().map(normalizeVillage);
    }

    const nearby = pool
      .map((v) => ({
        ...v,
        distance_km: Number(haversineKm(lat, lon, v.lat, v.lon).toFixed(2)),
      }))
      .filter((v) => v.distance_km <= radiusKm)
      .sort((a, b) => a.distance_km - b.distance_km);

    if (nearby.length > 0) {
      return Response.json({ villages: nearby });
    }

    const reversed = await reverseNominatim(lat, lon).catch(() => null);
    if (reversed) {
      await upsertVillages(db, [reversed]).catch(() => {});
      return Response.json({
        villages: [{ ...reversed, distance_km: 0 }],
      });
    }

    return Response.json({ villages: [] });
  }

  if (q !== null) {
    const trimmed = q.trim();
    if (!trimmed) return Response.json({ villages: [] });

    const local = await searchLocal(db, trimmed);
    if (local.length >= MAX_RESULTS) {
      return Response.json({ villages: local.slice(0, MAX_RESULTS) });
    }

    let remote = await searchPhoton(trimmed).catch(() => []);
    if (remote.length === 0) {
      remote = await searchNominatim(trimmed).catch(() => []);
    }
    if (remote.length > 0) {
      await upsertVillages(db, remote).catch(() => {});
    }

    const merged = deduplicateVillages([...local, ...remote]);
    return Response.json({ villages: merged });
  }

  return Response.json({ villages: readVillages().slice(0, MAX_RESULTS).map(normalizeVillage) });
}
