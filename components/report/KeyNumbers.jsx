'use client';

import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import styles from './Report.module.css';

const MONTHS_PER_QUARTER = 3;

export default function KeyNumbers({ plan }) {
  const { t } = useLanguage('screens');
  const { scheme } = plan;
  const years = scheme.total_quarters / 4;
  const months = scheme.interest_only_quarters * MONTHS_PER_QUARTER;
  const numbers = [
    { label: 'total_cost', value: formatRupees(plan.project_cost), source: 'calculated' },
    { label: 'loan_to_ask', value: formatRupees(plan.loan_amount), source: 'calculated' },
    { label: 'payment_3_months', value: formatRupees(plan.quarterly_instalment), source: 'calculated' },
    { label: 'interest_one_year', value: `${scheme.annual_rate_percent}%`, source: 'rate_fixed_by_scheme' },
  ];
  return (
    <section className={styles.card}>
      <h2>{t('feature_loan')}</h2>
      <p><b>{scheme.name}</b>, {t('payment_time', { years, months })}</p>
      <dl className={styles.numbers}>
        {numbers.map(({ label, value, source }) => (
          <div key={label}><dt>{t(label)}</dt><dd>{value}</dd><dd className={styles.source}>{t(source)}</dd></div>
        ))}
      </dl>
      {plan.extra_cash_needed > 0 && <p>{t('extra_cash', { amount: formatRupees(plan.extra_cash_needed) })}</p>}
      {plan.unused_margin > 0 && <p>{t('unused_savings', { amount: formatRupees(plan.unused_margin) })}</p>}
    </section>
  );
}
