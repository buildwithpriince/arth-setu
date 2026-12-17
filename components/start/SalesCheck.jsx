'use client';

import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import StatusLabel from '../StatusLabel';
import { profitIsOk } from './answers';
import NumberField from './NumberField';
import styles from './Questions.module.css';

const FIELDS = { profit_per_100: 'ask_profit', monthly_fixed_cost: 'ask_costs', expected_monthly_sales: 'ask_month_sales' };

function Answer({ plan }) {
  const { t } = useLanguage('screens');
  const { sales_target: target, affordability } = plan;
  return (
    <div className={styles.answer} aria-live="polite">
      <p><b>{t('sell_to_repay', { amount: formatRupees(target.minimum_daily_sales) })}</b></p>
      {affordability && <StatusLabel status={affordability.status} />}
      {affordability?.safer_loan_amount < plan.loan_amount && (
        <p>{t('safer_loan', { amount: formatRupees(affordability.safer_loan_amount) })}</p>
      )}
      <p>{t('put_aside', { amount: formatRupees(plan.monthly_saving_needed) })}</p>
    </div>
  );
}

// Moves to the report's "Your loan" tab when that is built.
export default function SalesCheck({ answers, change, plan }) {
  const { t } = useLanguage('screens');
  const hasWrongProfit = answers.profit_per_100 !== undefined && !profitIsOk(answers);
  return (
    <>
      <h1>{t('result_title', { business: t(`shop_${answers.category}`), village: answers.village.name })}</h1>
      {answers.is_example && <p className={styles.note}>{t('example_note')}</p>}
      <section className={styles.step}>
        <h2>{t('ask_sales')}</h2>
        <p className={styles.more}>{t('ask_sales_more')}</p>
        {Object.entries(FIELDS).map(([name, key]) => (
          <NumberField key={name} label={t(key)} value={answers[name]} onChange={(number) => change({ [name]: number })} />
        ))}
        <p className={styles.problem} role="alert">{hasWrongProfit && t('need_profit')}</p>
        {plan?.sales_target && <Answer plan={plan} />}
      </section>
    </>
  );
}
