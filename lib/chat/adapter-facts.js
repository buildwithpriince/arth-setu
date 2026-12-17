// ADAPTER for Apurva's buildFacts: add chat labels and omit a safer amount that is not below the loan.
import { chatText, hasChatText } from './messages.js';

function isSaferLoanLower(finance) {
  const { affordability, loan_amount: loan } = finance ?? {};
  const safer = affordability?.safer_loan_amount;
  return safer != null && safer < loan;
}

const number = new Intl.NumberFormat('en-IN');

function mapShopsLabel(location, label) {
  const shops = location?.shops_on_map?.value;
  if (shops == null) return null;
  return label(shops === 0 ? 'ready_shops_map_zero' : 'fact_map_shops', {
    count: number.format(shops), radius: location.radius_km,
  });
}

function businessLabel(category, label) {
  if (!category) return null;
  const key = `fact_business_${category}`;
  return label(hasChatText('en', key) ? key : 'fact_business_other');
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
  const ownerFacts = buildFacts(context);
  const facts = {
    ...ownerFacts,
    safer_loan: isSaferLoanLower(finance) ? ownerFacts.safer_loan : null,
    shops_on_map: mapShopsLabel(location, label),
    interest_only_time: quarters == null ? null : label('fact_interest_period', { quarters }),
    status_label: status ? label(`ready_status_${status}`) : null,
    payment_label: label('fact_payment'),
    keep_label: label('fact_keep'),
    business_item: businessLabel(category, label),
  };
  if (missing.size) console.warn('Chat facts used English labels', { language, keys: [...missing] });
  return Object.fromEntries(Object.entries(facts).filter(([, value]) => value != null));
}
