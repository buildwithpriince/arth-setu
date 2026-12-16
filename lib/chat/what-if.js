import { planFields } from '@/lib/finance/input.js';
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
