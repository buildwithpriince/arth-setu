'use client';

import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import styles from './Questions.module.css';

const MONTHS_PER_QUARTER = 3;
const QUARTERS_PER_YEAR = 4;

function SchemeLines({ scheme }) {
  const { t } = useLanguage('screens');
  const years = scheme.total_quarters / QUARTERS_PER_YEAR;
  const months = scheme.interest_only_quarters * MONTHS_PER_QUARTER;
  return (
    <>
      <p className={styles.scheme}><b>{scheme.name}</b><small>{t('rate_fixed_by_scheme')}</small></p>
      <p>{t('interest_one_year')}: <b>{scheme.annual_rate_percent}%</b>, {t('payment_time', { years, months })}</p>
    </>
  );
}

// Looks like a printed loan slip. It changes while the user types.
export default function LoanSheet({ plan, children }) {
  const { t } = useLanguage('screens');
  const amount = (value) => (plan ? formatRupees(value) : t('not_yet'));
  const rows = {
    total_cost: plan?.project_cost,
    loan_to_ask: plan?.loan_amount,
    own_money: plan?.own_contribution,
  };
  return (
    <aside className={styles.sheet}>
      <h2>{t('plan_so_far')}</h2>
      {plan && <SchemeLines scheme={plan.scheme} />}
      <dl>
        {Object.entries(rows).map(([key, value]) => (
          <div key={key}><dt>{t(key)}</dt><dd>{amount(value)}</dd></div>
        ))}
        <div className={styles.total}><dt>{t('payment_3_months')}</dt><dd>{amount(plan?.quarterly_instalment)}</dd></div>
      </dl>
      {plan?.extra_cash_needed > 0 && <p>{t('extra_cash', { amount: formatRupees(plan.extra_cash_needed) })}</p>}
      {plan?.unused_margin > 0 && <p>{t('unused_savings', { amount: formatRupees(plan.unused_margin) })}</p>}
      <p className={styles.note}>{t('estimate_note')}</p>
      {children}
    </aside>
  );
}
