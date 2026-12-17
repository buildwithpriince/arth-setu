'use client';

import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import styles from './Report.module.css';

const COLUMNS = { you_pay: 'payment', interest: 'interest', pays_back: 'principal', still_to_pay: 'closing' };

// Closed at first, because 28 rows would hide everything below them.
export default function PaymentTable({ schedule }) {
  const { t } = useLanguage('screens');
  return (
    <details className={styles.details}>
      <summary>{t('all_payments', { count: schedule.length })}</summary>
      {/* The table can slide sideways on a small phone. tabIndex lets a keyboard slide it too. */}
      <div className={styles.slide} tabIndex={0} role="region" aria-label={t('all_payments', { count: schedule.length })}>
        <table>
          <thead>
            <tr><th scope="col">{t('payment_number')}</th>{Object.keys(COLUMNS).map((key) => <th key={key} scope="col">{t(key)}</th>)}</tr>
          </thead>
          <tbody>
            {schedule.map((row) => (
              <tr key={row.quarter}>
                <th scope="row">{row.quarter}</th>
                {Object.entries(COLUMNS).map(([key, field]) => <td key={key}>{formatRupees(row[field])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
