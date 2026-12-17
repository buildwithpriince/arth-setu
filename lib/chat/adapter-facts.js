// ADAPTER for Apurva's buildFacts: read the contract sales and safer-loan fields. Remove those overrides once advice uses the same paths.
import { formatInr } from '@/lib/advice/facts.js';
import { chatText, hasChatText } from './messages.js';

function financeFacts(finance) {
  const { affordability, loan_amount: loan } = finance ?? {};
  const safer = affordability?.safer_loan_amount;
  return {
    expected_monthly_sales: formatInr(affordability?.expected_monthly_sales),
    safer_loan: safer != null && safer < loan ? formatInr(safer) : null,
  };
}

const number = new Intl.NumberFormat('en-IN');

function mapShopsLabel(location, label) {
  const shops = location?.shops_on_map?.value;
  if (shops == null) return null;
  return label(shops === 0 ? 'ready_shops_map_zero' : 'fact_map_shops', {
    count: number.format(shops), radius: location.radius_km,
  });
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
  const facts = {
    ...buildFacts(context),
    ...financeFacts(finance),
    shops_on_map: mapShopsLabel(location, label),
    interest_only_time: quarters == null ? null : label('fact_interest_period', { quarters }),
    status_label: status ? label(`ready_status_${status}`) : null,
    payment_label: label('fact_payment'),
    keep_label: label('fact_keep'),
    business_item: category ? label(`fact_business_${category}`) : null,
  };
  if (missing.size) console.warn('Chat facts used English labels', { language, keys: [...missing] });
  return Object.fromEntries(Object.entries(facts).filter(([, value]) => value != null));
}
