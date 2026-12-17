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
    like: (col, val) => {
      state.filters.push({ op: 'like', col, val });
      return builder;
    },
    gte: () => builder,
    lte: () => builder,
    order: () => builder,
    limit: () => Promise.resolve(resolveFn(state)),
    maybeSingle: () => Promise.resolve(resolveFn(state)),
  };
  return builder;
}

describe('GET /api/shops Supabase-primary', () => {
  beforeEach(() => {
    mockGetDb.mockReset();
    mockFetchOverpass.mockReset();
    mockFetchOverpass.mockRejectedValue(new Error('Overpass HTTP 502'));
  });

  it('serves stale (>24h) region_geo_cache directly without calling fetchOverpass and attaches village population', async () => {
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
    expect(body.retrieved_at).toBe('2025-01-01T00:00:00Z');
    expect(body.people_5km).toBe(12000);
    expect(body.people_10km).toBe(45000);
    expect(body.people_year).toBe(2020);
  });

  it('bypasses Tier 1/2 and calls fetchOverpass when ?refresh=1 is passed', async () => {
    mockFetchOverpass.mockResolvedValue({
      competitors: [{ osm_id: 'node/50', name: 'Live Kirana', lat: 22.37, lon: 73.13, source: 'OpenStreetMap' }],
      anchors: [],
    });
    mockGetDb.mockReturnValue({
      from: () => ({
        select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }),
        upsert: () => Promise.resolve({ error: null }),
      }),
    });

    const req = new Request('http://localhost/api/shops?lat=22.369&lon=73.128&category=retail&refresh=1');
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(mockFetchOverpass).toHaveBeenCalledTimes(1);
    expect(body.data_source).toBe('overpass_live');
    expect(body.competitors_10km[0].name).toBe('Live Kirana');
  });

  it('serves nearby region_geo_cache (<= 3 km) in Tier 1 without calling fetchOverpass', async () => {
    mockGetDb.mockReturnValue({
      from: (table) =>
        makeQueryBuilder((state) => {
          if (table === 'region_geo_cache' && state.filters.some((f) => f.col === 'geo_hash')) {
            return { data: null };
          }
          if (table === 'region_geo_cache' && state.filters.some((f) => f.col === 'category')) {
            return {
              data: [
                {
                  geo_hash: '22.37_73.13_retail',
                  region_label: 'Nearby',
                  category: 'retail',
                  lat: 22.37,
                  lon: 73.13,
                  competitors_5km: [],
                  competitors_10km: [{ osm_id: 'node/10', name: 'Nearby Store', lat: 22.37, lon: 73.13 }],
                  demand_anchors_10km: [],
                  clusters: [],
                  retrieved_at: '2025-06-01T00:00:00Z',
                },
              ],
            };
          }
          return { data: null };
        }),
    });

    const req = new Request('http://localhost/api/shops?lat=22.369&lon=73.128&category=retail');
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(mockFetchOverpass).not.toHaveBeenCalled();
    expect(body.data_source).toBe('supabase_primary');
    expect(body.competitors_10km[0].name).toBe('Nearby Store');
  });

  it('serves shops bounding-box + Haversine fallback (including anchor_* rows) in Tier 2 without calling fetchOverpass', async () => {
    mockGetDb.mockReturnValue({
      from: (table) =>
        makeQueryBuilder((state) => {
          if (table === 'region_geo_cache') {
            return state.filters.some((f) => f.col === 'geo_hash') ? { data: null } : { data: [] };
          }
          if (table === 'shops') {
            if (state.filters.some((f) => f.op === 'like')) {
              return {
                data: [
                  {
                    osm_id: 'node/200',
                    category: 'anchor_school',
                    name: 'Undera Primary School',
                    lat: 22.309,
                    lon: 73.183,
                    fetched_at: '2026-12-01T00:00:00Z',
                  },
                ],
              };
            }
            return {
              data: [
                {
                  osm_id: 'node/99',
                  category: 'retail',
                  name: 'Saved Kirana',
                  lat: 22.308,
                  lon: 73.182,
                  fetched_at: '2026-12-01T00:00:00Z',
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

  it('returns overpass_unavailable with empty arrays when Supabase is empty and Overpass fails', async () => {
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
    expect(mockFetchOverpass).toHaveBeenCalledTimes(1);
    expect(body.data_source).toBe('overpass_unavailable');
    expect(body.osm_coverage_level).toBe('none');
    expect(body.competitors_5km).toEqual([]);
    expect(body.competitors_10km).toEqual([]);
    expect(body.demand_anchors_10km).toEqual([]);
    expect(body.retrieved_at).toBeNull();
  });
});
