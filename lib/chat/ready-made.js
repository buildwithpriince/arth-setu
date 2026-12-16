import { formatRupees } from '@/components/formatRupees.js';

function answer(messageKey, values = {}) {
  return { messageKey, values };
}

function dailySales({ finance }) {
  const target = finance?.sales_target;
  if (!target) return answer('ready_add_costs');
  return answer('ready_daily_sales', {
    daily: formatRupees(target.minimum_daily_sales),
    monthly: formatRupees(target.minimum_monthly_sales),
  });
}

function saferLoan({ finance }) {
  if (!finance?.sales_target) return answer('ready_add_costs');
  const affordability = finance.affordability;
  if (!affordability) return answer('ready_add_expected_sales');
  const status = answer(`ready_status_${affordability.status}`);
  const safer = affordability.safer_loan_amount;
  if (affordability.status === 'comfortable' || safer == null || safer >= finance.loan_amount) return status;
  return { ...status, details: [answer('ready_safer_amount', { amount: formatRupees(safer) })] };
}

function paymentTime({ finance }) {
  if (!finance) return answer('ready_report_missing');
  const payment = answer('ready_regular_payment', { amount: formatRupees(finance.quarterly_instalment) });
  const quarters = finance.scheme.interest_only_quarters;
  if (!quarters) return payment;
  const firstPayment = finance.schedule.find((row) => row.phase === 'interest_only')?.payment;
  const initial = finance.interest_only_mode === 'capitalise'
    ? answer('ready_interest_added', { quarters })
    : firstPayment == null
      ? answer('ready_interest_period', { quarters })
      : answer('ready_interest_payment', { quarters, amount: formatRupees(firstPayment) });
  return { ...initial, details: [payment] };
}

const REASON_CODES = new Set([
  'SC_FAMILIES_ONLY', 'BANK_DECIDES', 'PMEGP_NEW_UNITS_ONLY', 'PMEGP_HELP_LOCKED_3_YEARS',
  'PMEGP_CLASS_8_NEEDED', 'PMEGP_STATUS_CHECK', 'PMEGP_SELLING_ONLY_LIMITED',
]);

function optionDetails(option) {
  const amounts = answer('ready_scheme_amounts', {
    name: option.name,
    own: formatRupees(option.own_money),
    payment: formatRupees(option.quarterly_instalment),
    total: formatRupees(option.total_paid_by_user),
  });
  const reasons = option.reasons.map((code) => ({
    ...answer(REASON_CODES.has(code) ? `ready_reason_${code}` : 'ready_reason_other'), code,
  }));
  return [amounts, ...reasons];
}

function compareSchemes({ comparison }) {
  if (!comparison?.options.length) return answer('ready_compare_missing');
  return { ...answer('ready_compare'), details: comparison.options.flatMap(optionDetails) };
}

function nearbyShops({ location }) {
  if (!location) return answer('ready_shops_missing');
  const count = location.shops_on_map?.value;
  const map = count == null ? answer('ready_shops_missing') : answer(
    count === 0 ? 'ready_shops_map_zero' : 'ready_shops_map',
    { count, radius: location.radius_km },
  );
  const ownCount = location.shops_user_count?.value;
  if (ownCount == null) return map;
  return { ...map, details: [answer('ready_shops_counted', { count: ownCount })] };
}

function nextSteps({ finance }) {
  if (!finance?.sales_target) return answer('ready_add_costs');
  if (!finance.affordability) return answer('ready_add_expected_sales');
  return answer('ready_next_steps', {
    daily: formatRupees(finance.sales_target.minimum_daily_sales),
  });
}

const REPORT_ANSWERS = {
  daily_sales: dailySales,
  safer_loan: saferLoan,
  payment_time: paymentTime,
  compare_schemes: compareSchemes,
  nearby_shops: nearbyShops,
  next_steps: nextSteps,
};

export function getReadyAnswer(id, report) {
  if (!report || !Object.hasOwn(REPORT_ANSWERS, id)) return answer('ready_report_missing');
  return REPORT_ANSWERS[id](report);
}
