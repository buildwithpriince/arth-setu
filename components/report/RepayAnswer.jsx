'use client';

import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import StatusLabel from '../StatusLabel';
import styles from './Report.module.css';

const STATUS_COLOURS = { comfortable: 'var(--good)', tight: 'var(--tight)', not_affordable: 'var(--bad)' };

// Two bars on one scale, so the user sees the gap without reading the amounts.
function DailySales({ must, expect, status }) {
  const { t } = useLanguage('screens');
  const longest = Math.max(must, expect);
  const bars = [
    { label: 'you_must_sell', amount: must, colour: 'var(--quiet)' },
    { label: 'you_expect', amount: expect, colour: STATUS_COLOURS[status] },
  ];
  return (
    <dl className={styles.daily}>
      {bars.map(({ label, amount, colour }) => (
        <div key={label}>
          <dt>{t(label)}</dt><dd>{formatRupees(amount)}</dd>
          <i style={{ width: `${(amount / longest) * 100}%`, background: colour }} />
        </div>
      ))}
    </dl>
  );
}

// The bank's "coverage ratio" in simple words: 1.07 means 107 rupees for every 100.
function coverageText(t, { coverage_ratio: ratio }) {
  return ratio > 0 ? t('coverage_line', { amount: formatRupees(Math.round(ratio * 100)) }) : t('loss_line');
}

// Used by the loan planner and by the full report.
export default function RepayAnswer({ plan }) {
  const { t } = useLanguage('screens');
  const { sales_target: target, affordability } = plan;
  if (!affordability) return <p><b>{t('sell_to_repay', { amount: formatRupees(target.minimum_daily_sales) })}</b></p>;
  const expect = Math.round(affordability.expected_monthly_sales / target.selling_days);
  const safer = affordability.safer_loan_amount;
  return (
    <>
      <StatusLabel status={affordability.status} />
      <DailySales must={target.minimum_daily_sales} expect={expect} status={affordability.status} />
      <p>{coverageText(t, affordability)}</p>
      {safer > 0 && safer < plan.loan_amount && <p><b>{t('safer_loan', { amount: formatRupees(safer) })}</b></p>}
      <p>{t('put_aside', { amount: formatRupees(plan.monthly_saving_needed) })}</p>
    </>
  );
}
