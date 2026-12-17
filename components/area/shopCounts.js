// We have not collected shops for these, so a 0 would look like a real count.
const NOT_COLLECTED = ['other'];

// null means "we do not know". It is never shown as 0.
// The server sends 'supabase_empty' when it found nothing at all, which also happens when the database fails.
export function shopCounts(geoData, category) {
  if (!geoData || geoData.data_source === 'supabase_empty') return { within5: null, within10: null, places: null };
  const places = geoData.demand_anchors_10km.length;
  if (NOT_COLLECTED.includes(category)) return { within5: null, within10: null, places };
  return { within5: geoData.competitors_5km.length, within10: geoData.competitors_10km.length, places };
}
