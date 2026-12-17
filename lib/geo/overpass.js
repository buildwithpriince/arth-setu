const OVERPASS_MIRRORS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];
const OVERPASS_TIMEOUT_MS = 3500;
const OVERPASS_TOTAL_BUDGET_MS = 6000;
const USER_AGENT = 'ArthSetu-Geo/1.0';

const CATEGORY_TAGS = {
  dairy: [
    ['shop', 'dairy'],
    ['craft', 'dairy'],
    ['amenity', 'milk_vending_machine'],
  ],
  retail: [
    ['shop', 'convenience'],
    ['shop', 'general'],
    ['shop', 'supermarket'],
    ['shop', 'grocery'],
  ],
  kirana: [
    ['shop', 'convenience'],
    ['shop', 'general'],
    ['shop', 'supermarket'],
    ['shop', 'grocery'],
  ],
  textiles: [
    ['shop', 'tailor'],
    ['shop', 'clothes'],
    ['shop', 'fabric'],
    ['craft', 'tailor'],
  ],
  tailoring: [
    ['shop', 'tailor'],
    ['shop', 'clothes'],
    ['shop', 'fabric'],
    ['craft', 'tailor'],
  ],
  agro: [
    ['craft', 'mill'],
    ['shop', 'agrarian'],
    ['shop', 'farm'],
    ['industrial', 'mill'],
  ],
  mill: [
    ['craft', 'mill'],
    ['shop', 'agrarian'],
    ['shop', 'farm'],
    ['industrial', 'mill'],
  ],
  flour_mill: [
    ['craft', 'mill'],
    ['shop', 'agrarian'],
    ['shop', 'farm'],
    ['industrial', 'mill'],
  ],
  repairs: [
    ['shop', 'car_repair'],
    ['shop', 'motorcycle_repair'],
    ['shop', 'bicycle'],
    ['craft', 'electronics_repair'],
    ['shop', 'electronics'],
  ],
  repair: [
    ['shop', 'car_repair'],
    ['shop', 'motorcycle_repair'],
    ['shop', 'bicycle'],
    ['craft', 'electronics_repair'],
    ['shop', 'electronics'],
  ],
  other: [
    ['shop', '*'],
  ],
};

const ANCHOR_TAGS = [
  ['amenity', 'school'],
  ['amenity', 'marketplace'],
  ['amenity', 'clinic'],
  ['amenity', 'hospital'],
];

function tagClauses(tags, lat, lon, radiusM) {
  return tags
    .map(([k, v]) => (v === '*' ? `nwr["${k}"](around:${radiusM},${lat},${lon});` : `nwr["${k}"="${v}"](around:${radiusM},${lat},${lon});`))
    .join('\n');
}

export function buildOverpassQuery(lat, lon, category, radiusM = 10000) {
  const catTags = CATEGORY_TAGS[category] || [['shop', '*']];
  return `
[out:json][timeout:12];
(
  ${tagClauses(catTags, lat, lon, radiusM)}
  ${tagClauses(ANCHOR_TAGS, lat, lon, radiusM)}
);
out center;
`.trim();
}

function isAnchorElement(tags = {}) {
  return (
    tags.amenity === 'school' ||
    tags.amenity === 'marketplace' ||
    tags.amenity === 'clinic' ||
    tags.amenity === 'hospital'
  );
}

function anchorKind(tags = {}) {
  if (tags.amenity === 'school') return 'school';
  if (tags.amenity === 'marketplace') return 'marketplace';
  if (tags.amenity === 'clinic' || tags.amenity === 'hospital') return 'clinic';
  return 'anchor';
}

export function parseOverpassElements(elements = [], category = 'custom') {
  const competitors = [];
  const anchors = [];

  for (const el of elements) {
    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;

    const tags = el.tags || {};
    const osm_id = `${el.type}/${el.id}`;
    const name = tags.name || tags['name:en'] || null;

    if (isAnchorElement(tags)) {
      anchors.push({
        osm_id,
        osm_type: el.type,
        kind: anchorKind(tags),
        name: name || anchorKind(tags),
        lat,
        lon,
        source: 'OpenStreetMap',
      });
    } else {
      competitors.push({
        osm_id,
        osm_type: el.type,
        category,
        name: name || 'Unnamed mapped shop',
        lat,
        lon,
        source: 'OpenStreetMap',
      });
    }
  }

  return { competitors, anchors };
}

export async function fetchOverpass(lat, lon, category) {
  const query = buildOverpassQuery(lat, lon, category, 10000);
  const deadline = Date.now() + OVERPASS_TOTAL_BUDGET_MS;
  let lastError = null;

  for (const url of OVERPASS_MIRRORS) {
    const remaining = deadline - Date.now();
    if (remaining <= 200) break;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(OVERPASS_TIMEOUT_MS, remaining));

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          'User-Agent': USER_AGENT,
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      });

      if (!response.ok) {
        console.warn(`Overpass mirror ${url} returned HTTP ${response.status}`);
        lastError = new Error(`Overpass HTTP ${response.status}`);
        continue;
      }

      const data = await response.json();
      const elements = data.elements || [];
      return parseOverpassElements(elements, category);
    } catch (err) {
      console.warn(`Overpass mirror ${url} failed:`, err?.message || err);
      lastError = err;
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError || new Error('All Overpass mirrors failed');
}
