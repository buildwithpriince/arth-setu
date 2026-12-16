'use client';

import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import styles from './Questions.module.css';

export default function PlanSoFar({ answers, plan }) {
  const { t } = useLanguage('screens');
  const rows = {
    step_village: answers.village?.name,
    step_business: answers.category && t(`shop_${answers.category}`),
    own_money: plan && formatRupees(answers.margin),
    loan_to_ask: plan && formatRupees(plan.loan_amount),
    payment_3_months: plan && formatRupees(plan.quarterly_instalment),
    you_must_sell: plan?.sales_target && formatRupees(plan.sales_target.minimum_daily_sales),
  };
  return (
    <aside className={styles.side}>
      <h2>{t('plan_so_far')}</h2>
      <dl>
        {Object.entries(rows).map(([key, value]) => (
          <div key={key}><dt>{t(key)}</dt><dd>{value || t('not_yet')}</dd></div>
        ))}
      </dl>
    </aside>
  );
}
