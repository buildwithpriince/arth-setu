import { MAX_SAVINGS, MIN_SAVINGS } from '../../lib/finance/schemes.js';

const MAX_RESULTS = 6;
const KM_PER_DEGREE = 111;
// Further than this, the person is probably outside our villages.
const NEAREST_LIMIT_KM = 10;

export const STEPS = ['village', 'business', 'savings', 'shops', 'sales'];

// Names match docs/CONTRACTS.md. undefined means "not answered yet".
// null in shops_user_count is a real answer: "I don't know".
export const EMPTY_ANSWERS = {
  village: undefined,
  category: undefined,
  activity: undefined,
  margin: undefined,
  shops_user_count: undefined,
  profit_per_100: undefined,
  monthly_fixed_cost: undefined,
  expected_monthly_sales: undefined,
};

// "1,00,000" gives 100000, and an empty box gives undefined.
export function readNumber(text) {
  const digits = text.replace(/\D/g, '');
  return digits === '' ? undefined : Number(digits);
}

export const savingsAreOk = ({ margin }) => margin >= MIN_SAVINGS && margin <= MAX_SAVINGS;
const profitIsOk = ({ profit_per_100: profit }) => profit > 0 && profit <= 100;

// Dairy always makes and kirana always sells. Only textiles is asked.
export function chooseBusiness(answers, category) {
  return { ...answers, category, activity: category === 'retail' ? 'sell' : 'make' };
}

function salesProblem(answers) {
  if (!profitIsOk(answers)) return 'need_profit';
  if (answers.monthly_fixed_cost === undefined) return 'need_costs';
  return answers.expected_monthly_sales === undefined ? 'need_sales' : null;
}

// Gives the key of the message to show, or null when the step is complete.
export function problemIn(step, answers) {
  if (step === 'village') return answers.village ? null : 'need_village';
  if (step === 'business') return answers.category ? null : 'need_business';
  if (step === 'savings') return savingsAreOk(answers) ? null : 'need_savings';
  if (step === 'shops') return answers.shops_user_count === undefined ? 'need_shops' : null;
  return salesProblem(answers);
}

// What buildPlan() needs, or null when there is not enough yet.
export function planInputFrom(answers) {
  if (!savingsAreOk(answers) || !answers.category) return null;
  const input = { margin: answers.margin, category: answers.category };
  if (!profitIsOk(answers) || answers.monthly_fixed_cost === undefined) return input;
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

export function nearestVillage(villages, place) {
  let best = null;
  let bestKm = NEAREST_LIMIT_KM;
  for (const village of villages) {
    const km = kmBetween(place, village);
    if (km <= bestKm) {
      best = village;
      bestKm = km;
    }
  }
  return best;
}
