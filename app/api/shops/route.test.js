import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockGetDb, mockFetchOverpass } = vi.hoisted(() => ({
  mockGetDb: vi.fn(),
  mockFetchOverpass: vi.fn(),
}));

vi.mock('@/lib/geo/overpass', () => ({
  fetchOverpass: mockFetchOverpass,
}));

vi.mock('@/lib/db', () => ({
  getDb: mockGetDb,
}));

import { GET } from './route';

function makeQueryBuilder(resolveFn) {
  const state = { filters: [] };
  const builder = {
    select: () => builder,
    eq: (col, val) => {
      state.filters.push({ op: 'eq', col, val });
      return builder;
    },
    in: (col, val) => {
      state.filters.push({ op: 'in', col, val });
      return builder;
    },
    gte: () => builder,
    lte: () => builder,
    order: () => builder,
    limit: () => Promise.resolve(resolveFn(state)),
    range: () => Promise.resolve(resolveFn(state)),
    maybeSingle: () => Promise.resolve(resolveFn(state)),
  };
  return builder;
}

describe('GET /api/shops Supabase-only', () => {
  beforeEach(() => {
    mockGetDb.mockReset();
    mockFetchOverpass.mockReset();
  });

  it('serves region_geo_cache directly without calling fetchOverpass and attaches village population', async () => {
    mockGetDb.mockReturnValue({
      from: (table) =>
        makeQueryBuilder((state) => {
          if (table === 'villages') {
            return { data: { lat: 22.369, lon: 73.128, people_5km: 12000, people_10km: 45000, people_year: 2020 } };
          }
          if (table === 'region_geo_cache' && state.filters.some((f) => f.col === 'geo_hash')) {
            return {
              data: {
                geo_hash: '22.37_73.13_retail',
                region_label: 'Undera',
                category: 'retail',
                lat: 22.369,
                lon: 73.128,
                competitors_5km: [{ osm_id: 'node/1', name: 'Stale Kirana', lat: 22.37, lon: 73.13 }],
                competitors_10km: [{ osm_id: 'node/1', name: 'Stale Kirana', lat: 22.37, lon: 73.13 }],
                demand_anchors_10km: [{ osm_id: 'node/2', kind: 'school', name: 'Village School', lat: 22.37, lon: 73.14 }],
                clusters: [],
                retrieved_at: '2025-01-01T00:00:00Z',
              },
            };
          }
          return { data: null };
        }),
    });

    const req = new Request('http://localhost/api/shops?category=retail&village_code=V001');
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(mockFetchOverpass).not.toHaveBeenCalled();
    expect(body.data_source).toBe('supabase_primary');
    expect(body.competitors_10km).toHaveLength(1);
    expect(body.demand_anchors_10km).toHaveLength(1);
    expect(body.people_5km).toBe(12000);
    expect(body.people_10km).toBe(45000);
    expect(body.people_year).toBe(2020);
  });

  it('serves shops bounding-box + Haversine results (including anchor_school) without calling fetchOverpass', async () => {
    mockGetDb.mockReturnValue({
      from: (table) =>
        makeQueryBuilder((state) => {
          if (table === 'region_geo_cache') {
            return state.filters.some((f) => f.col === 'geo_hash') ? { data: null } : { data: [] };
          }
          if (table === 'shops') {
            const inFilter = state.filters.find((f) => f.op === 'in');
            if (inFilter && inFilter.val.includes('anchor_school')) {
              return {
                data: [
                  {
                    osm_id: 'overture/200',
                    category: 'anchor_school',
                    raw_type: 'school',
                    name: 'Undera Primary School',
                    lat: 22.309,
                    lon: 73.183,
                    confidence: 0.95,
                    source: 'Overture Maps',
                  },
                ],
              };
            }
            return {
              data: [
                {
                  osm_id: 'overture/99',
                  category: 'retail',
                  raw_type: 'convenience_store',
                  name: 'Saved Kirana',
                  lat: 22.308,
                  lon: 73.182,
                  confidence: 0.9,
                  source: 'Overture Maps',
                },
              ],
            };
          }
          return { data: null };
        }),
    });

    const req = new Request('http://localhost/api/shops?lat=22.3072&lon=73.1812&category=retail');
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(mockFetchOverpass).not.toHaveBeenCalled();
    expect(body.data_source).toBe('supabase_fallback');
    expect(body.competitors_10km).toHaveLength(1);
    expect(body.competitors_10km[0].name).toBe('Saved Kirana');
    expect(body.demand_anchors_10km).toHaveLength(1);
    expect(body.demand_anchors_10km[0].kind).toBe('school');
  });

  it('never shows 0 shops when the database fails', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    mockGetDb.mockReturnValue({
      from: (table) => makeQueryBuilder(() => (
        table === 'shops' ? { data: null, error: { message: 'pretend' } } : { data: null }
      )),
    });
    const res = await GET(new Request('http://localhost/api/shops?lat=22.3072&lon=73.1812&category=retail'));
    expect((await res.json()).data_source).toBe('supabase_empty');
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('returns supabase_empty with empty arrays when no rows match in Supabase and never calls Overpass', async () => {
    mockGetDb.mockReturnValue({
      from: (table) =>
        makeQueryBuilder((state) => {
          if (table === 'region_geo_cache') {
            return state.filters.some((f) => f.col === 'geo_hash') ? { data: null } : { data: [] };
          }
          if (table === 'shops') {
            return { data: [] };
          }
          return { data: null };
        }),
    });

    const req = new Request('http://localhost/api/shops?lat=22.3072&lon=73.1812&category=retail');
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(mockFetchOverpass).not.toHaveBeenCalled();
    expect(body.data_source).toBe('supabase_empty');
    expect(body.osm_coverage_level).toBe('none');
    expect(body.competitors_5km).toEqual([]);
    expect(body.competitors_10km).toEqual([]);
    expect(body.demand_anchors_10km).toEqual([]);
    expect(body.retrieved_at).toBeNull();
  });
});
