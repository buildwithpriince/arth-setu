import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockGetDb } = vi.hoisted(() => ({
  mockGetDb: vi.fn(),
}));

vi.mock('@/lib/db', () => ({
  getDb: mockGetDb,
}));

import { GET } from './route';

const MOCK_VILLAGES = [
  { village_code: 'V_UNDERA', name: 'Undera', block: 'Vadodara', district: 'Vadodara', state: 'Gujarat', lat: 22.369, lon: 73.128, source: 'census_2011' },
  { village_code: 'V_ALKAPURI', name: 'Alkapuri', block: 'Vadodara', district: 'Vadodara', state: 'Gujarat', lat: 22.3106, lon: 73.1726, source: 'census_2011' },
  { village_code: 'V_MANJALPUR', name: 'Manjalpur', block: 'Vadodara', district: 'Vadodara', state: 'Gujarat', lat: 22.2734, lon: 73.195, source: 'census_2011' },
  { village_code: 'V_SURAT', name: 'Surat', block: 'Surat', district: 'Surat', state: 'Gujarat', lat: 21.1702, lon: 72.8311, source: 'census_2011' },
];

function mockDbWith(rows) {
  let filters = {};
  const builder = {
    select: () => builder,
    gte: (col, val) => {
      filters[`${col}_min`] = val;
      return builder;
    },
    lte: (col, val) => {
      filters[`${col}_max`] = val;
      return builder;
    },
    limit: () => {
      const filtered = rows.filter(
        (r) =>
          r.lat >= (filters.lat_min ?? -90) &&
          r.lat <= (filters.lat_max ?? 90) &&
          r.lon >= (filters.lon_min ?? -180) &&
          r.lon <= (filters.lon_max ?? 180)
      );
      return Promise.resolve({ data: filtered });
    },
  };
  return { from: () => builder };
}

describe('GET /api/villages nearest-village sorting', () => {
  beforeEach(() => {
    mockGetDb.mockReset();
    mockGetDb.mockReturnValue(mockDbWith(MOCK_VILLAGES));
  });

  it('returns Alkapuri first for Alkapuri coordinates, sorted by ascending distance_km', async () => {
    const req = new Request('http://localhost/api/villages?lat=22.311&lon=73.173&radius_km=15');
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.villages[0].name).toBe('Alkapuri');
    expect(body.villages[0].distance_km).toBeLessThan(body.villages[1].distance_km);
  });

  it('returns Manjalpur first for Manjalpur coordinates, not Undera', async () => {
    const req = new Request('http://localhost/api/villages?lat=22.273&lon=73.195&radius_km=15');
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.villages[0].name).toBe('Manjalpur');
    expect(body.villages[0].distance_km).toBeLessThan(1);
  });

  it('returns Surat first for Surat coordinates, not Undera', async () => {
    const req = new Request('http://localhost/api/villages?lat=21.1702&lon=72.8311&radius_km=15');
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.villages).toHaveLength(1);
    expect(body.villages[0].name).toBe('Surat');
    expect(body.villages[0].distance_km).toBe(0);
  });
});
