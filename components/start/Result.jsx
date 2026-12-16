'use client';

import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import StatusLabel from '../StatusLabel';
import styles from './Questions.module.css';

// A short answer until the full report page is built.
export default function Result({ answers, plan, onChange }) {
  const { t } = useLanguage('screens');
  const { sales_target: target, affordability } = plan;
  const isTooMuch = affordability.safer_loan_amount < plan.loan_amount;
  const numbers = {
    you_must_sell: target.minimum_daily_sales,
    you_expect: Math.round(answers.expected_monthly_sales / target.selling_days),
    loan_to_ask: plan.loan_amount,
    payment_3_months: plan.quarterly_instalment,
  };
  return (
    <div className={styles.result}>
      <h1>{t('result_title', { business: t(`shop_${answers.category}`), village: answers.village.name })}</h1>
      <StatusLabel status={affordability.status} />
      <dl>
        {Object.entries(numbers).map(([key, amount]) => (
          <div key={key}><dt>{t(key)}</dt><dd>{formatRupees(amount)}</dd></div>
        ))}
      </dl>
      {isTooMuch && <p><b>{t('safer_loan', { amount: formatRupees(affordability.safer_loan_amount) })}</b></p>}
      {plan.extra_cash_needed > 0 && <p>{t('extra_cash', { amount: formatRupees(plan.extra_cash_needed) })}</p>}
      <p>{t('put_aside', { amount: formatRupees(plan.monthly_saving_needed) })}</p>
      <p className={styles.note}>{t('estimate_note')} {t('report_soon')}</p>
      <button className={styles.second} onClick={onChange}>{t('change_answers')}</button>
    </div>
  );
}
