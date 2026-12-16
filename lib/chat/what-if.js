import { planFields } from '@/lib/finance/input.js';
import { buildPlan } from '@/lib/finance';
import { formatRupees } from '@/components/formatRupees.js';
import { chatText } from './messages.js';
import { aiOutputSchema } from './shape.js';

const changeShape = aiOutputSchema.shape.changes;

export function checkChanges(changes, inputs) {
  const parsed = changeShape.safeParse(changes);
  if (!inputs || !parsed.success) return { ok: false, messageKey: inputs ? 'what_if_ask_again' : 'ready_report_missing' };
  const entries = Object.entries(parsed.data);
  if (!entries.length || entries.some(([key, value]) => value == null || !planFields[key].safeParse(value).success)) {
    return { ok: false, messageKey: 'what_if_ask_again' };
  }
  const updated = { ...inputs, ...parsed.data };
  if (updated.profit_per_100 == null && updated.monthly_fixed_cost != null) {
    return { ok: false, messageKey: 'what_if_need_profit' };
  }
  if (updated.monthly_fixed_cost == null && updated.profit_per_100 != null) {
    return { ok: false, messageKey: 'what_if_need_costs' };
  }
  return { ok: true, inputs: updated, changes: parsed.data };
}

function scenario(inputs, calculate) {
  const plan = calculate(inputs);
  const result = {
    loan_amount: plan.loan_amount,
    quarterly_instalment: plan.quarterly_instalment,
    minimum_daily_sales: plan.sales_target?.minimum_daily_sales ?? null,
    status: plan.affordability?.status ?? null,
    safer_loan_amount: plan.affordability?.safer_loan_amount ?? null,
  };
  return { result, capped: plan.warnings.includes('PROJECT_CAPPED') };
}

export function applyWhatIf({ inputs, changes }, calculate = buildPlan) {
  const checked = checkChanges(changes, inputs);
  return checked.ok ? scenario(checked.inputs, calculate).result : null;
}

function scenarioLines(result, capped) {
  const lines = [
    ['what_if_loan', { loan: formatRupees(result.loan_amount) }],
    ['ready_regular_payment', { amount: formatRupees(result.quarterly_instalment) }],
  ];
  if (capped) lines.push(['what_if_capped']);
  if (result.status && result.minimum_daily_sales != null) {
    lines.push(['what_if_daily_sales', { daily: formatRupees(result.minimum_daily_sales) }]);
  }
  if (result.status === 'tight' || result.status === 'not_affordable') {
    lines.push([`ready_status_${result.status}`]);
    if (result.safer_loan_amount == null) throw new Error('Missing safer amount');
    lines.push(['ready_safer_amount', { amount: formatRupees(result.safer_loan_amount) }]);
  }
  return lines;
}

const SUGGESTIONS = ['daily_sales', 'safer_loan', 'compare_schemes'];

export function whatIfResponse({ inputs, changes, language }, calculate = buildPlan) {
  const checked = checkChanges(changes, inputs);
  if (!checked.ok) {
    return { kind: 'answer', source: 'ready_made', reply: chatText(language, checked.messageKey),
      changes: {}, result: null, suggestions: SUGGESTIONS };
  }
  const { result, capped } = scenario(checked.inputs, calculate);
  const repeated = Object.entries(checked.changes).map(([key, amount]) => [
    `what_if_change_${key}`, { amount: key === 'profit_per_100' ? amount : formatRupees(amount) },
  ]);
  const reply = [...repeated, ...scenarioLines(result, capped)]
    .map(([key, values]) => chatText(language, key, values)).join(' ');
  return { kind: 'what_if', source: 'ai', reply, changes: checked.changes, result, suggestions: SUGGESTIONS };
}
