import { chooseScheme, loanForProject } from '@/lib/finance/plan.js';
import { buildSchedule } from '@/lib/finance';
import { GIVEN_REASON, HUNDREDTHS_PER_PERCENT, MUDRA, PERCENT_DIVISOR, PMEGP } from './rules.js';

function share(amount, percent) {
  return Math.floor((amount * percent) / PERCENT_DIVISOR);
}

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

export function mudraOption(input, rate) {
  const cost = input.project_cost;
  const minimumOwnMoney = cost <= MUDRA.no_own_money_limit ? 0 : share(cost, MUDRA.own_money_percent);
  const loan = Math.min(cost - minimumOwnMoney, MUDRA.max_loan);
  const time = cost <= MUDRA.short_project_limit ? MUDRA.short_time : MUDRA.long_time;
  return optionWithPayments(input, {
    id: MUDRA.id, name: MUDRA.name, fit: 'check', reasons: [...MUDRA.reasons],
    own_money: cost - loan, government_help: 0, loan_amount: loan, rate_type: 'example', ...time,
  }, rate);
}

export function pmegpOption(input, rate) {
  const { project_cost: cost, activity, special_group: special } = input;
  const limits = PMEGP.limits[activity];
  const ownMoney = share(cost, special ? PMEGP.special_own_money_percent : PMEGP.own_money_percent);
  const help = share(Math.min(cost, limits.government_help), special ? PMEGP.special_help_percent : PMEGP.help_percent);
  const reasons = [...PMEGP.reasons];
  if (cost > limits.class_eight) reasons.push('PMEGP_CLASS_8_NEEDED');
  if (activity === 'sell') reasons.push('PMEGP_SELLING_ONLY_LIMITED');
  // The report estimates payments after applying the government's share.
  return optionWithPayments(input, {
    id: PMEGP.id, name: PMEGP.name, fit: activity === 'sell' ? 'unlikely' : 'check', reasons,
    own_money: ownMoney, government_help: help, loan_amount: cost - ownMoney - help,
    rate_type: 'example', ...PMEGP.time,
  }, rate);
}
