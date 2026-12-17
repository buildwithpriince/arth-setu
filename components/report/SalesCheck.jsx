'use client';

import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import { profitIsOk } from '../start/answers';
import NumberField from '../start/NumberField';
import StatusLabel from '../StatusLabel';
import styles from './Report.module.css';

const FIELDS = { profit_per_100: 'ask_profit', monthly_fixed_cost: 'ask_costs', expected_monthly_sales: 'ask_month_sales' };
const SLIDER_STEP = 1000;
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

function Answer({ plan }) {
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

function WhatIf({ answers, change, target }) {
  const { t } = useLanguage('screens');
  const sales = answers.expected_monthly_sales ?? 0;
  // Twice the comfortable sales leaves room to try good and bad months.
  const most = Math.ceil((target.comfortable_monthly_sales * 2) / SLIDER_STEP) * SLIDER_STEP;
  return (
    <label className={styles.whatIf}>
      <b>{t('what_if')}</b>
      <input
        type="range" min="0" max={most} step={SLIDER_STEP} value={sales} aria-valuetext={formatRupees(sales)}
        onChange={(event) => change({ expected_monthly_sales: Number(event.target.value) })}
      />
    </label>
  );
}

export default function SalesCheck({ answers, change, plan }) {
  const { t } = useLanguage('screens');
  const hasWrongProfit = answers.profit_per_100 !== undefined && !profitIsOk(answers);
  return (
    <section className={`${styles.card} ${styles.two}`}>
      <div>
        <h2>{t('ask_sales')}</h2>
        <p className={styles.note}>{t('ask_sales_more')}</p>
        {Object.entries(FIELDS).map(([name, key]) => (
          <NumberField key={name} label={t(key)} value={answers[name]} onChange={(number) => change({ [name]: number })} />
        ))}
        <p className={styles.problem} role="alert">{hasWrongProfit && t('need_profit')}</p>
      </div>
      <div className={styles.answer}>
        {plan.sales_target && <Answer plan={plan} />}
        {plan.sales_target && <WhatIf answers={answers} change={change} target={plan.sales_target} />}
      </div>
    </section>
  );
}
