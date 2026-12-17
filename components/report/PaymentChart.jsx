'use client';

import { useLanguage } from '../language/useLanguage';
import { formatRupees } from '../formatRupees';
import styles from './Report.module.css';

const QUARTERS_PER_YEAR = 4;

// One column for each payment. The picker and the table below give the same numbers as words,
// so screen readers skip the picture.
export default function PaymentChart({ schedule, instalment, chosen, onChoose }) {
  const { t } = useLanguage('screens');
  const biggest = Math.max(...schedule.map((row) => row.payment));
  const heightOf = (amount) => `${(amount / biggest) * 100}%`;
  const years = schedule.length / QUARTERS_PER_YEAR;
  return (
    <div className={styles.chart} aria-hidden="true">
      <p className={styles.level}>{formatRupees(instalment)}</p>
      <div className={styles.columns}>
        {schedule.map((row, index) => (
          <div key={row.quarter} className={index === chosen ? styles.chosen : undefined} onClick={() => onChoose(index)}>
            {row.principal > 0 && <i style={{ height: heightOf(row.principal), background: 'var(--payback)' }} />}
            {row.payment > 0 && <i style={{ height: heightOf(row.interest), background: 'var(--interest)' }} />}
          </div>
        ))}
      </div>
      <div className={styles.years}>
        <span>{t('year', { number: 1 })}</span><span>{t('year', { number: years })}</span>
      </div>
    </div>
  );
}
