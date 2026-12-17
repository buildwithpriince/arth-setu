'use client';

import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import { schemeName } from './official';
import styles from './SchemeTable.module.css';

// options has the shape of contracts/compare.response.json.
export default function SchemeTable({ options, projectCost }) {
  const { t } = useLanguage('screens');
  const rows = [
    ['own_money', (o) => formatRupees(o.own_money), (o) =>
      o.extra_cash_needed > 0 && t('more_than_saved', { amount: formatRupees(o.extra_cash_needed) })],
    ['government_pays', (o) => (o.government_help ? formatRupees(o.government_help) : t('nothing'))],
    ['loan', (o) => formatRupees(o.loan_amount)],
    ['interest_one_year', (o) => `${o.annual_rate_percent}%`, (o) => t(`rate_${o.rate_type}`)],
    ['payment_3_months', (o) => formatRupees(o.quarterly_instalment), (o) =>
      t('payment_time', { years: o.total_quarters / 4, months: o.interest_only_quarters * 3 })],
    ['pay_with_own', (o) => formatRupees(o.total_paid_by_user)],
  ];

  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>{t('total_cost')}: {formatRupees(projectCost)}</th>
          {options.map((option) => (
            <th key={option.id} scope="col">
              {schemeName(option)}
              {option.fit === 'unlikely' && <small className={styles.unlikely}>{t('fit_unlikely')}</small>}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([key, value, small]) => (
          <tr key={key}>
            <th scope="row">{t(key)}</th>
            {options.map((option) => (
              <td key={option.id}>{value(option)}{small && <small>{small(option)}</small>}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
