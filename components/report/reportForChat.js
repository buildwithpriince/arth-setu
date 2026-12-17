import { buildPlan } from '@/lib/finance/plan.js';
import { compareFor } from '../schemes/compareFor';
import { planInputFrom, savingsAreOk } from '../start/answers';

// Matches the 10 km circle on "Your area".
const RADIUS_KM = 10;
// The chat does not know what the user picks on "Schemes", so it uses the starting choices.
const FIRST_CHOICES = { special_group: false };

// null stays null with quality 'missing', so the chat never says 0 when we do not know.
const count = (value, quality) => ({ value, quality: value === null ? 'missing' : quality });

function locationFor({ village, shops_user_count }, shopsOnMap) {
  if (!village) return null;
  const { code, name, block, lat, lon } = village;
  return {
    village: { village_code: code, name, block, lat, lon },
    radius_km: RADIUS_KM,
    // We have no real data for people yet.
    people: count(null),
    // 'partial', because the map misses many village shops.
    shops_on_map: count(shopsOnMap, 'partial'),
    shops_user_count: count(shops_user_count, 'user_reported'),
  };
}

// What <ChatButton report={...} /> needs, or null when there is no loan to talk about yet.
// The village may be missing, because "Schemes" works without one.
// shopsOnMap is the map's count within 10 km, or null when we do not know it.
export function reportForChat(answers, shopsOnMap = null) {
  if (!answers?.category || !savingsAreOk(answers)) return null;
  const planInput = planInputFrom(answers);
  return {
    inputs: { ...planInput, activity: answers.activity },
    finance: buildPlan(planInput),
    comparison: compareFor(answers, FIRST_CHOICES),
    location: locationFor(answers, shopsOnMap),
  };
}
