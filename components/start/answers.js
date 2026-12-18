import { MAX_SAVINGS, MIN_SAVINGS } from '../../lib/finance/schemes.js';
import { formatRupees } from '../formatRupees';

const MAX_RESULTS = 6;
const KM_PER_DEGREE = 111;
// Further than this, the person is probably outside our villages.
const NEAREST_LIMIT_KM = 10;
const NEAREST_CHOICES = 4;

// The smallest and biggest savings, as text for the messages.
export const LIMITS = { min: formatRupees(MIN_SAVINGS), max: formatRupees(MAX_SAVINGS) };

// Names match docs/CONTRACTS.md. undefined means "not answered yet".
// null in shops_user_count means "I don't know". It is never 0.
export const EMPTY_ANSWERS = {
  village: undefined,
  category: undefined,
  activity: undefined,
  // Only for 'other': the user's own words. They stay on this phone.
  business_name: '',
  // A starting point for the slider, so the loan sheet shows how it works at once.
  margin: 50000,
  shops_user_count: null,
  profit_per_100: undefined,
  monthly_fixed_cost: undefined,
  expected_monthly_sales: undefined,
  interest_only_mode: 'pay',
  is_example: false,
};

export const answersFromExample = ({ village, inputs }) => ({
  ...EMPTY_ANSWERS, ...inputs, village, is_example: true,
});

// "1,00,000" gives 100000, and an empty box gives undefined.
export function readNumber(text) {
  const digits = text.replace(/\D/g, '');
  return digits === '' ? undefined : Number(digits);
}

export const savingsAreOk = ({ margin }) => margin >= MIN_SAVINGS && margin <= MAX_SAVINGS;
export const profitIsOk = ({ profit_per_100: profit }) => profit > 0 && profit <= 100;

// Repair work is neither making nor selling, and we do not know what an 'other' business does.
const ACTIVITIES = { dairy: 'make', retail: 'sell', textiles: 'make', mill: 'make' };
// In the order the screens show them.
export const BUSINESSES = ['dairy', 'retail', 'textiles', 'mill', 'repair', 'other'];
// Only a tailor may stitch clothes or just sell them. The others do one known thing.
export const ASKS_ACTIVITY = ['textiles'];

export function chooseBusiness(answers, category) {
  return { ...answers, category, activity: ACTIVITIES[category] };
}

// Gives the name of the first step that is not complete, or null when all are.
export function firstProblem(answers) {
  if (!answers.village) return 'village';
  if (!answers.category) return 'business';
  return savingsAreOk(answers) ? null : 'savings';
}

// What buildPlan() needs, or null when there is not enough yet.
// The loan needs only the savings. The sales parts also need the business.
export function planInputFrom(answers) {
  if (!savingsAreOk(answers)) return null;
  const { margin, category, interest_only_mode } = answers;
  const input = { margin, category, interest_only_mode };
  const knowsSales = answers.category && profitIsOk(answers) && answers.monthly_fixed_cost !== undefined;
  if (!knowsSales) return input;
  return {
    ...input,
    profit_per_100: answers.profit_per_100,
    monthly_fixed_cost: answers.monthly_fixed_cost,
    expected_monthly_sales: answers.expected_monthly_sales,
  };
}

export function findVillages(villages, text) {
  const start = text.trim().toLowerCase();
  if (start === '') return [];
  return villages.filter((village) => village.name.toLowerCase().startsWith(start)).slice(0, MAX_RESULTS);
}

function kmBetween(a, b) {
  const north = (a.lat - b.lat) * KM_PER_DEGREE;
  // Lines of longitude get closer together away from the equator.
  const east = (a.lon - b.lon) * KM_PER_DEGREE * Math.cos((a.lat * Math.PI) / 180);
  return Math.hypot(north, east);
}

// The nearest places first, as { village, km }. Empty when the person is outside our area.
export function nearestVillages(villages, place) {
  return villages
    .map((village) => ({ village, km: kmBetween(place, village) }))
    .filter(({ km }) => km <= NEAREST_LIMIT_KM)
    .sort((a, b) => a.km - b.km)
    .slice(0, NEAREST_CHOICES);
}
