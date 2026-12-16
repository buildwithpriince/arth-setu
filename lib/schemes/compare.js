import { chooseScheme, loanForProject } from '@/lib/finance/plan.js';
import { buildSchedule } from '@/lib/finance';
import { GIVEN_REASON, HUNDREDTHS_PER_PERCENT } from './rules.js';

function optionWithPayments(input, option, rate) {
  const { quarterly_instalment, total_repayment } = buildSchedule({
    loan: option.loan_amount,
    rate,
    total_quarters: option.total_quarters,
    interest_only_quarters: option.interest_only_quarters,
    mode: 'pay',
  });
  return {
    ...option,
    annual_rate_percent: rate / HUNDREDTHS_PER_PERCENT,
    extra_cash_needed: Math.max(option.own_money - input.margin, 0),
    quarterly_instalment,
    total_repayment,
    total_paid_by_user: option.own_money + total_repayment,
  };
}

export function givenOption(input) {
  const scheme = chooseScheme(input.project_cost);
  const loan = loanForProject(input.project_cost, scheme);
  return optionWithPayments(input, {
    id: 'nsfdc',
    name: scheme.name,
    fit: 'check',
    reasons: [GIVEN_REASON],
    own_money: input.project_cost - loan,
    government_help: 0,
    loan_amount: loan,
    rate_type: 'fixed_by_scheme',
    total_quarters: scheme.total_quarters,
    interest_only_quarters: scheme.interest_only_quarters,
  }, scheme.annual_rate);
}
