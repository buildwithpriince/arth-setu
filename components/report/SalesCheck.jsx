'use client';

import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import { profitIsOk } from '../start/answers';
import NumberField from '../start/NumberField';
import RepayAnswer from './RepayAnswer';
import styles from './Report.module.css';

const FIELDS = { profit_per_100: 'ask_profit', monthly_fixed_cost: 'ask_costs', expected_monthly_sales: 'ask_month_sales' };
const SLIDER_STEP = 1000;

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
        {plan.sales_target && <RepayAnswer plan={plan} />}
        {plan.sales_target && <WhatIf answers={answers} change={change} target={plan.sales_target} />}
      </div>
    </section>
  );
}
