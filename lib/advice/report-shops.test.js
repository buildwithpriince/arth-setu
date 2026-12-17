import { beforeEach, expect, it, vi } from 'vitest';
import request from '@/contracts/report.request.json';

vi.mock('server-only', () => ({}));
const getShops = vi.fn();
vi.mock('@/app/api/shops/route', () => ({ GET: getShops }));
const { POST } = await import('@/app/api/report/route.js');

const places = [{ name: 'School' }];
const shop = { name: 'Asha Kirana', distance_km: 1.2, lat: 22.14, lon: 73.19 };
const found = (shops) => Response.json({ data_source: 'supabase_fallback', osm_coverage_level: 'low', competitors_5km: shops, competitors_10km: shops, demand_anchors_10km: places });

async function report(changes) {
  const response = await POST(new Request('http://localhost/api/report', { method: 'POST', body: JSON.stringify({ ...request, shops_user_count: 4, ...changes }) }));
  return response.json();
}

beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}));

it('gives the shops the map found', async () => {
  getShops.mockResolvedValue(found([shop]));
  const { location, advice } = await report({ category: 'retail' });
  expect(location.shops_on_map).toMatchObject({ value: 1, source: 'Overture Maps', quality: 'partial' });
  expect(advice.competition).toContain('at least 1');
});

it.each(['retail', 'other'])('never says 0 shops for %s, and uses the count of the user', async (category) => {
  getShops.mockResolvedValue(found([]));
  const { location, advice } = await report({ category });
  expect(location.shops_on_map).toMatchObject({ value: null, quality: 'missing' });
  expect(advice.competition).toContain('You counted 4');
});

it('still gives a report when the shops cannot be read', async () => {
  getShops.mockRejectedValue(new Error('no database'));
  expect((await report({})).location.shops_on_map.value).toBeNull();
  expect(console.warn).toHaveBeenCalled();
});
