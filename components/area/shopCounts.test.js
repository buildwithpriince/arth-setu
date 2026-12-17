import { expect, it } from 'vitest';
import { shopCounts } from './shopCounts';

const found = (shops5, shops10, places) => ({
  data_source: 'supabase_fallback',
  competitors_5km: Array(shops5).fill({}), competitors_10km: Array(shops10).fill({}), demand_anchors_10km: Array(places).fill({}),
});
const UNKNOWN = { within5: null, within10: null, places: null };

it('counts the shops and places on the map', () => {
  expect(shopCounts(found(3, 5, 42), 'retail')).toEqual({ within5: 3, within10: 5, places: 42 });
});

it('keeps 0 when the map has places but no such shop', () => {
  expect(shopCounts(found(0, 0, 31), 'dairy').within10).toBe(0);
});

it('does not turn a failed request or an empty database into 0', () => {
  expect(shopCounts(null, 'retail')).toEqual(UNKNOWN);
  expect(shopCounts({ ...found(0, 0, 0), data_source: 'supabase_empty' }, 'retail')).toEqual(UNKNOWN);
});

it('does not count "other", because we have not collected those shops', () => {
  expect(shopCounts(found(0, 0, 31), 'other')).toEqual({ within5: null, within10: null, places: 31 });
});
