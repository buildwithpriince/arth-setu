import { describe, expect, it } from 'vitest';
import { classifyArea } from './classify';

describe('classifyArea', () => {
  it('flags low OSM coverage as requiring local verification', () => {
    const result = classifyArea({
      competitors5km: [],
      competitors10km: [],
      demandAnchors10km: [{ osm_id: 'node/1', kind: 'school' }],
      userReportedCount: 0,
    });

    expect(result.osm_coverage_level).toBe('low');
    expect(result.local_verification_required).toBe(true);
    expect(result.state).toBe('unverified_opportunity_candidate');
    expect(result.label).toBe('Requires local field check');
  });

  it('returns mapped_competitor_found when verified OSM POIs exist', () => {
    const result = classifyArea({
      competitors5km: [{ osm_id: 'node/10' }],
      competitors10km: [{ osm_id: 'node/10' }],
      demandAnchors10km: [{ osm_id: 'node/1' }, { osm_id: 'node/2' }, { osm_id: 'node/3' }, { osm_id: 'node/4' }],
      userReportedCount: null,
    });

    expect(result.state).toBe('mapped_competitor_found');
    expect(result.osm_coverage_level).toBe('adequate');
    expect(result.local_verification_required).toBe(false);
  });
});
