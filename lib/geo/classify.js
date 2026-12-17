/**
 * Honest 4-state competitor taxonomy & OSM coverage gate.
 * Missing OSM tags are NEVER treated as proof of zero real-world competition.
 */
export function classifyArea({
  competitors5km = [],
  competitors10km = [],
  demandAnchors10km = [],
  userReportedCount = null,
}) {
  const totalMappedPois = competitors10km.length + demandAnchors10km.length;

  let osm_coverage_level = 'none';
  if (totalMappedPois >= 5) osm_coverage_level = 'adequate';
  else if (totalMappedPois >= 1) osm_coverage_level = 'low';

  const hasMapped = competitors10km.length > 0;
  const hasUserReported = Number.isFinite(userReportedCount) && userReportedCount > 0;
  const hasAnchors = demandAnchors10km.length > 0;

  let state = 'no_mapped_match_unknown_coverage';
  let label = 'No mapped match — unknown local coverage';
  let local_verification_required = osm_coverage_level !== 'adequate';

  if (hasMapped) {
    state = 'mapped_competitor_found';
    label = 'Mapped competitors found';
  } else if (hasUserReported) {
    state = 'user_reported_competitor';
    label = 'User-reported competitors';
  } else if (hasAnchors && (!hasUserReported || userReportedCount <= 1)) {
    state = 'unverified_opportunity_candidate';
    label = 'Requires local field check';
    local_verification_required = true;
  }

  return {
    state,
    label,
    osm_coverage_level,
    local_verification_required,
    counts: {
      competitors_5km: competitors5km.length,
      competitors_10km: competitors10km.length,
      demand_anchors_10km: demandAnchors10km.length,
      user_reported: Number.isFinite(userReportedCount) ? userReportedCount : null,
    },
  };
}
