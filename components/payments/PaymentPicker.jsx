'use client';

import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import styles from './PaymentPicker.module.css';

const MONTHS_PER_QUARTER = 3;

function paymentDetails(t, { payment, interest, principal, phase }) {
  if (payment === 0) return t('payment_added', { interest: formatRupees(interest) });
  if (phase === 'interest_only') return t('payment_interest_only');
  return t('payment_split', { interest: formatRupees(interest), payback: formatRupees(principal) });
}

// Explains one payment at a time. Used with the bridge and with the chart.
export default function PaymentPicker({ schedule, chosen, onChoose }) {
  const { t } = useLanguage('screens');
  const last = schedule.length - 1;
  const row = schedule[chosen];
  const number = chosen + 1;
  return (
    <>
      <div className={styles.picker}>
        <button type="button" aria-label={t('earlier_payment')} onClick={() => onChoose(Math.max(0, chosen - 1))}>−</button>
        <input
          type="range" min="0" max={last} value={chosen} aria-label={t('choose_payment')}
          onChange={(event) => onChoose(Number(event.target.value))}
        />
        <button type="button" aria-label={t('later_payment')} onClick={() => onChoose(Math.min(last, chosen + 1))}>+</button>
      </div>
      <p className={styles.line} aria-live="polite">
        <b>{t('payment_line', { number, total: schedule.length, months: number * MONTHS_PER_QUARTER, amount: formatRupees(row.payment) })}</b>{' '}
        {paymentDetails(t, row)}
      </p>
      <p className={styles.key}>
        <span><i style={{ background: 'var(--interest)' }} />{t('interest')}</span>
        <span><i style={{ background: 'var(--payback)' }} />{t('pays_back')}</span>
      </p>
    </>
  );
}
