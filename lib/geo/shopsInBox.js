import { deduplicatePois } from './haversine.js';

// Supabase gives at most this many rows for one question.
const PAGE_SIZE = 1000;
// A box a little over 10 km to each side. The exact circle is cut out of it later.
const LAT_REACH = 0.091;
const LON_REACH = 0.1;
const COLUMNS = 'osm_id, name, category, raw_type, lat, lon, confidence, source';

function askForPage(db, categories, { lat, lon }, start) {
  return db
    .from('shops')
    .select(COLUMNS, { count: 'exact' })
    .in('category', categories)
    .gte('lat', lat - LAT_REACH)
    .lte('lat', lat + LAT_REACH)
    .gte('lon', lon - LON_REACH)
    .lte('lon', lon + LON_REACH)
    // Without a fixed order, a shop could come on two pages or on none.
    .order('osm_id')
    .range(start, start + PAGE_SIZE - 1);
}

// Reads every saved place in the box, page by page. A row limit here once left out
// the whole north of the city. It throws when a page fails, because a part of the
// shops would look like a real count.
export async function readShopsInBox(db, categories, centre) {
  const rows = [];
  let total = 0;
  do {
    const { data, count, error } = await askForPage(db, categories, centre, rows.length);
    if (error) throw new Error(`The shops could not be read: ${error.message}`);
    if (data.length === 0) break;
    rows.push(...data);
    total = count ?? 0;
  } while (rows.length < total);
  return deduplicatePois(rows);
}
