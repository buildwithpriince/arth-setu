/**
 * Formats whole-rupee numbers in Indian grouping (e.g., ₹9,00,000).
 * Why: Rural entrepreneurs and bank officers expect Indian comma placement.
 */
export function formatInr(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return null;
  }
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

/**
 * Builds a flat dictionary of allowed {{blank}} keys and formatted values
 * matching contracts/report.response.json. Missing values are omitted.
 */
export function buildFacts({ location = {}, finance = {}, comparison = {} } = {}) {
  const pmegpOption = comparison?.options?.find((opt) => opt.id === 'pmegp');

  const raw = {
    village_name: location?.village?.name ?? null,
    block_name: location?.village?.block ?? null,
    radius_km: location?.radius_km != null ? String(location.radius_km) : null,
    people_nearby:
      location?.people?.value != null
        ? Number(location.people.value).toLocaleString('en-IN')
        : null,
    shops_nearby:
      location?.shops_on_map?.value != null
        ? String(location.shops_on_map.value)
        : null,
    // The user's own count. Kept apart, so we never say the map shows it.
    shops_user_counted:
      location?.shops_user_count?.value != null
        ? String(location.shops_user_count.value)
        : null,
    own_money: formatInr(finance?.own_contribution),
    project_cost: formatInr(finance?.project_cost),
    loan_amount: formatInr(finance?.loan_amount),
    quarterly_payment: formatInr(finance?.quarterly_instalment),
    daily_sales_needed: formatInr(finance?.sales_target?.minimum_daily_sales),
    monthly_sales_needed: formatInr(finance?.sales_target?.minimum_monthly_sales),
    expected_monthly_sales: formatInr(finance?.affordability?.expected_monthly_sales),
    total_repayment: formatInr(finance?.total_repayment),
    yearly_interest:
      finance?.scheme?.annual_rate_percent != null
        ? `${finance.scheme.annual_rate_percent}%`
        : null,
    safer_loan: formatInr(finance?.affordability?.safer_loan_amount),
    repayment_status: finance?.affordability?.status ?? null,
    scheme_name: finance?.scheme?.name ?? null,
    pmegp_subsidy: formatInr(pmegpOption?.government_help),
  };

  return Object.fromEntries(
    Object.entries(raw).filter(([, value]) => value !== null && value !== '')
  );
}
