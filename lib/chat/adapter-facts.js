// ADAPTER for Apurva's buildFacts: add missing chat facts. Delete redundant fields when the merged helper supplies them.
import { formatRupees } from '@/components/formatRupees.js';
import { chatText, hasChatText } from './messages.js';

function financeFacts(finance) {
  const { scheme, sales_target: sales, affordability } = finance ?? {};
  const safer = affordability?.safer_loan_amount;
  const money = {
    project_cost: finance?.project_cost,
    loan_amount: finance?.loan_amount,
    own_money: finance?.own_contribution,
    quarterly_payment: finance?.quarterly_instalment,
    daily_sales_needed: sales?.minimum_daily_sales,
    monthly_sales_needed: sales?.minimum_monthly_sales,
    expected_monthly_sales: affordability?.expected_monthly_sales,
    safer_loan: safer != null && safer < finance.loan_amount ? safer : null,
    total_repayment: finance?.total_repayment,
  };
  return {
    ...Object.fromEntries(Object.entries(money).filter(([, amount]) => amount != null)
      .map(([key, amount]) => [key, formatRupees(amount)])),
    scheme_name: scheme?.name,
    yearly_interest: scheme?.annual_rate_percent == null ? null : `${scheme.annual_rate_percent}%`,
  };
}

const number = new Intl.NumberFormat('en-IN');

function locationFacts(location, label) {
  const people = location?.people?.value;
  const shops = location?.shops_on_map?.value;
  return {
    village_name: location?.village?.name,
    block_name: location?.village?.block,
    people_nearby: people == null ? null : number.format(people),
    shops_on_map: shops == null ? null : label(shops === 0 ? 'ready_shops_map_zero' : 'fact_map_shops', {
      count: number.format(shops), radius: location.radius_km,
    }),
  };
}

export function buildChatFacts(context, buildFacts) {
  const { finance, location, language, category } = context;
  const missing = new Set();
  const label = (key, values) => {
    if (!hasChatText(language, key)) missing.add(key);
    return chatText(language, key, values);
  };
  const quarters = finance?.scheme?.interest_only_quarters;
  const status = finance?.affordability?.status;
  const extraFacts = {
    ...financeFacts(finance),
    ...locationFacts(location, label),
    interest_only_time: quarters == null ? null : label('fact_interest_period', { quarters }),
    status_label: status ? label(`ready_status_${status}`) : null,
    payment_label: label('fact_payment'),
    keep_label: label('fact_keep'),
    business_item: category ? label(`fact_business_${category}`) : null,
  };
  if (missing.size) console.warn('Chat facts used English labels', { language, keys: [...missing] });
  // The merged signature is wired by the caller once the advice code is available.
  const entries = (facts) => Object.entries(facts ?? {}).filter(([, value]) => value != null);
  return Object.fromEntries([...entries(extraFacts), ...entries(buildFacts?.(context))]);
}
