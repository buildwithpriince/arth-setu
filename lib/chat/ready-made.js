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

const REPORT_ANSWERS = {
  daily_sales: dailySales,
  safer_loan: saferLoan,
  payment_time: paymentTime,
};

export function getReadyAnswer(id, report) {
  if (!report || !Object.hasOwn(REPORT_ANSWERS, id)) return answer('ready_report_missing');
  return REPORT_ANSWERS[id](report);
}
