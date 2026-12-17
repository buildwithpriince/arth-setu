import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { classifyArea } from '../lib/geo/classify.js';
import { dbscanHaversine } from '../lib/geo/dbscan.js';
import { deduplicatePois, haversineKm, partitionByRadius } from '../lib/geo/haversine.js';
import { fetchOverpass } from '../lib/geo/overpass.js';

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), '.env.local'));
loadEnvFile(path.resolve(process.cwd(), '.env'));

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY;

if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SECRET_KEY in .env.local / .env');
  process.exit(1);
}

const db = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: { persistSession: false },
});

const DEMO_VILLAGES = [
  { name: 'Undera', aliases: ['Undera'], fallback: { lat: 22.369, lon: 73.128, label: 'Undera' } },
  { name: 'Anand', aliases: ['Anand'], fallback: { lat: 22.5645, lon: 72.9289, label: 'Anand' } },
  { name: 'Savli', aliases: ['Bhadarva', 'Savli'], fallback: null },
  { name: 'Padra', aliases: ['Dabhasa', 'Padra'], fallback: null },
  { name: 'Karjan', aliases: ['Miyagam', 'Karjan'], fallback: null },
  { name: 'Dabhoi', aliases: ['Kayavarohan', 'Dabhoi'], fallback: null },
];

const CATEGORIES = ['retail', 'dairy', 'textiles', 'mill', 'repair', 'other'];

const PHOTON_TERMS = {
  retail: ['grocery', 'kirana', 'supermarket'],
  dairy: ['dairy', 'milk'],
  textiles: ['tailor', 'clothes', 'fabric'],
  mill: ['flour mill', 'mill', 'agro'],
  repair: ['repair', 'mechanic', 'electronics'],
  other: ['shop', 'store'],
};

const ANCHOR_TERMS = [
  { q: 'school', kind: 'school' },
  { q: 'hospital', kind: 'hospital' },
  { q: 'clinic', kind: 'clinic' },
  { q: 'market', kind: 'marketplace' },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function makeGeoHash(lat, lon, category) {
  return `${lat.toFixed(2)}_${lon.toFixed(2)}_${category}`;
}

async function resolveVillage(entry) {
  for (const alias of entry.aliases) {
    const { data } = await db
      .from('villages')
      .select('village_code, name, lat, lon')
      .ilike('name', `%${alias}%`)
      .limit(1)
      .maybeSingle();
    if (data && Number.isFinite(Number(data.lat)) && Number.isFinite(Number(data.lon))) {
      return {
        name: entry.name,
        label: data.name || entry.name,
        lat: Number(data.lat),
        lon: Number(data.lon),
      };
    }
  }
  if (entry.fallback) {
    return {
      name: entry.name,
      label: entry.fallback.label,
      lat: entry.fallback.lat,
      lon: entry.fallback.lon,
    };
  }
  return null;
}

async function fetchPhotonQuery(q, lat, lon, attempt = 0) {
  const bbox = `${(lon - 0.1).toFixed(4)},${(lat - 0.09).toFixed(4)},${(lon + 0.1).toFixed(4)},${(lat + 0.09).toFixed(4)}`;
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&lat=${lat}&lon=${lon}&bbox=${bbox}&limit=30`;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': process.env.OVERPASS_USER_AGENT || 'ArthSetu-Seed/1.0' },
    });
    if (!res.ok) throw new Error(`Photon HTTP ${res.status}`);
    const data = await res.json();
    return Array.isArray(data?.features) ? data.features : [];
  } catch (err) {
    if (attempt < 2) {
      await sleep(1500 * (attempt + 1));
      return fetchPhotonQuery(q, lat, lon, attempt + 1);
    }
    console.warn(`Photon query "${q}" failed:`, err?.message || err);
    return [];
  }
}

async function fetchPhotonFallback(lat, lon, category) {
  const competitors = [];
  const anchors = [];
  const terms = PHOTON_TERMS[category] || ['shop'];

  for (const term of terms) {
    const features = await fetchPhotonQuery(term, lat, lon);
    for (const f of features) {
      const [fLon, fLat] = f.geometry?.coordinates || [];
      if (!Number.isFinite(fLat) || !Number.isFinite(fLon)) continue;
      if (haversineKm(lat, lon, fLat, fLon) > 10) continue;
      const props = f.properties || {};
      const osmId = props.osm_id ? `${props.osm_type || 'N'}/${props.osm_id}` : `photon/${fLat.toFixed(5)}_${fLon.toFixed(5)}`;
      competitors.push({
        osm_id: osmId,
        osm_type: props.osm_type || 'node',
        category,
        name: props.name || 'Unnamed mapped shop',
        lat: fLat,
        lon: fLon,
        source: 'OpenStreetMap',
      });
    }
    await sleep(1000);
  }

  for (const { q, kind } of ANCHOR_TERMS) {
    const features = await fetchPhotonQuery(q, lat, lon);
    for (const f of features) {
      const [fLon, fLat] = f.geometry?.coordinates || [];
      if (!Number.isFinite(fLat) || !Number.isFinite(fLon)) continue;
      if (haversineKm(lat, lon, fLat, fLon) > 10) continue;
      const props = f.properties || {};
      const osmId = props.osm_id ? `${props.osm_type || 'N'}/${props.osm_id}` : `photon/${kind}_${fLat.toFixed(5)}_${fLon.toFixed(5)}`;
      anchors.push({
        osm_id: osmId,
        osm_type: props.osm_type || 'node',
        kind,
        name: props.name || kind,
        lat: fLat,
        lon: fLon,
        source: 'OpenStreetMap',
      });
    }
    await sleep(1000);
  }

  return { competitors, anchors };
}

let consecutiveOverpassFailures = 0;

async function seedVillageCategory(village, category, { photonOnly = false, force = false } = {}) {
  const { lat, lon, label } = village;
  const geoHash = makeGeoHash(lat, lon, category);

  const { data: existing } = await db
    .from('region_geo_cache')
    .select('source, competitors_5km, competitors_10km, demand_anchors_10km')
    .eq('geo_hash', geoHash)
    .maybeSingle();

  const existingCount = (existing?.competitors_10km?.length || 0) + (existing?.demand_anchors_10km?.length || 0);
  if (!force && existingCount > 0) {
    return {
      village: label,
      category,
      source: 'skipped',
      shops_5km: existing.competitors_5km?.length || 0,
      shops_10km: existing.competitors_10km?.length || 0,
      anchors_10km: existing.demand_anchors_10km?.length || 0,
    };
  }

  let sourceUsed = 'overpass_live';
  let raw;

  if (photonOnly || consecutiveOverpassFailures >= 2) {
    sourceUsed = 'photon_fallback';
    raw = await fetchPhotonFallback(lat, lon, category);
  } else {
    try {
      raw = await fetchOverpass(lat, lon, category);
      consecutiveOverpassFailures = 0;
    } catch {
      consecutiveOverpassFailures += 1;
      sourceUsed = 'photon_fallback';
      raw = await fetchPhotonFallback(lat, lon, category);
    }
  }

  const dedupedCompetitors = deduplicatePois(raw.competitors || []);
  const dedupedAnchors = deduplicatePois(raw.anchors || []);
  const { competitors_5km, competitors_10km } = partitionByRadius(dedupedCompetitors, lat, lon);
  const { competitors_10km: demand_anchors_10km } = partitionByRadius(dedupedAnchors, lat, lon);
  const clusters = dbscanHaversine(competitors_10km, { clusterRadiusKm: 1.2, minSamples: 2 });
  const niche_classification = classifyArea({
    competitors5km: competitors_5km,
    competitors10km: competitors_10km,
    demandAnchors10km: demand_anchors_10km,
    userReportedCount: null,
  });
  const retrieved_at = new Date().toISOString();

  const shopRows = [
    ...competitors_10km.map((s) => ({
      osm_id: s.osm_id,
      category,
      name: s.name,
      lat: s.lat,
      lon: s.lon,
      fetched_at: retrieved_at,
    })),
    ...demand_anchors_10km.map((a) => ({
      osm_id: a.osm_id,
      category: `anchor_${a.kind || 'anchor'}`,
      name: a.name,
      lat: a.lat,
      lon: a.lon,
      fetched_at: retrieved_at,
    })),
  ];

  if (shopRows.length > 0) {
    await db.from('shops').upsert(shopRows, { onConflict: 'osm_id' });
  }

  const newCount = competitors_10km.length + demand_anchors_10km.length;

  if (existing?.source === 'overpass_live' && existingCount > 0 && (newCount === 0 || (sourceUsed === 'photon_fallback' && newCount < existingCount))) {
    return {
      village: label,
      category,
      source: 'skipped',
      shops_5km: existing.competitors_5km?.length || 0,
      shops_10km: existing.competitors_10km?.length || 0,
      anchors_10km: existing.demand_anchors_10km?.length || 0,
    };
  }

  await db.from('region_geo_cache').upsert(
    {
      geo_hash: geoHash,
      region_label: label,
      category,
      lat,
      lon,
      competitors_5km,
      competitors_10km,
      demand_anchors_10km,
      clusters,
      osm_coverage_level: niche_classification.osm_coverage_level,
      niche_classification,
      source: sourceUsed,
      retrieved_at,
    },
    { onConflict: 'geo_hash' }
  );

  return {
    village: label,
    category,
    source: sourceUsed,
    shops_5km: competitors_5km.length,
    shops_10km: competitors_10km.length,
    anchors_10km: demand_anchors_10km.length,
  };
}

async function main() {
  const villageArg = process.argv.find((a) => a.startsWith('--village='));
  const targetVillage = villageArg ? villageArg.split('=')[1].trim().toLowerCase() : null;
  const photonOnly = process.argv.includes('--photon-only');
  const force = process.argv.includes('--force');

  const selected = targetVillage
    ? DEMO_VILLAGES.filter((v) => v.name.toLowerCase() === targetVillage)
    : DEMO_VILLAGES;

  if (selected.length === 0) {
    console.error(`No matching demo village for "${targetVillage}"`);
    process.exit(1);
  }

  const summary = [];
  for (const entry of selected) {
    const resolved = await resolveVillage(entry);
    if (!resolved) {
      console.warn(`Could not resolve coordinates for ${entry.name}, skipping.`);
      continue;
    }
    for (const category of CATEGORIES) {
      console.log(`Seeding ${resolved.label} (${category})...`);
      const row = await seedVillageCategory(resolved, category, { photonOnly, force });
      summary.push(row);
      await sleep(1200);
    }
  }

  console.table(summary);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
