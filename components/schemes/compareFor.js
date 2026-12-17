import { calculateLoan } from '@/lib/finance/plan.js';
import { compareSchemes } from '@/lib/schemes';

// PMEGP gives services, such as repairs, the same money limits as selling.
// Its "only selling" warning is not for them, so we take that away.
function asService(comparison) {
  const options = comparison.options.map((option) => ({
    ...option,
    fit: 'check',
    reasons: option.reasons.filter((reason) => reason !== 'PMEGP_SELLING_ONLY_LIMITED'),
  }));
  return { ...comparison, options };
}

// The three schemes for this person's savings and business.
// choices holds special_group and bank_rate_percent. They are never saved.
export function compareFor({ margin, category, activity }, choices) {
  const { project_cost } = calculateLoan(margin);
  const isService = category === 'repair';
  const comparison = compareSchemes({
    project_cost, margin, category, activity: isService ? 'sell' : activity, ...choices,
  });
  return isService ? asService(comparison) : comparison;
}
