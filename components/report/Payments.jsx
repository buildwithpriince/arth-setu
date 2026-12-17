'use client';

import { useState } from 'react';
import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import PaymentPicker from '../payments/PaymentPicker';
import PaymentChart from './PaymentChart';
import PaymentTable from './PaymentTable';
import styles from './Report.module.css';

const MODES = { pay: 'interest_pay', capitalise: 'interest_add' };
const MONTHS_PER_QUARTER = 3;

function InterestChoice({ plan, change }) {
  const { t } = useLanguage('screens');
  const months = plan.scheme.interest_only_quarters * MONTHS_PER_QUARTER;
  return (
    <fieldset className={styles.choice}>
      <legend>{t('ask_interest', { months })}</legend>
      {Object.entries(MODES).map(([mode, key]) => (
        <button
          key={mode} type="button" aria-pressed={plan.interest_only_mode === mode}
          onClick={() => change({ interest_only_mode: mode })}
        >
          {t(key)}
        </button>
      ))}
    </fieldset>
  );
}

export function Totals({ plan }) {
  const { t } = useLanguage('screens');
  return (
    <dl className={styles.totals}>
      <div><dt>{t('payment_3_months')}</dt><dd>{formatRupees(plan.quarterly_instalment)}</dd></div>
      <div><dt>{t('total_interest')}</dt><dd>{formatRupees(plan.total_interest)}</dd></div>
      <div><dt>{t('pay_in_total')}</dt><dd>{formatRupees(plan.total_repayment)}</dd></div>
    </dl>
  );
}

export default function Payments({ plan, change }) {
  const { t } = useLanguage('screens');
  const { schedule } = plan;
  // Starts at the first full payment, because the user must prepare for that one.
  const [payment, setPayment] = useState(plan.scheme.interest_only_quarters);
  const chosen = Math.min(payment, schedule.length - 1);
  return (
    <section className={styles.card}>
      <h2>{t('feature_roadmap')}</h2>
      <p className={styles.note}>{t('feature_roadmap_more')}</p>
      <InterestChoice plan={plan} change={change} />
      <Totals plan={plan} />
      <PaymentChart schedule={schedule} instalment={plan.quarterly_instalment} chosen={chosen} onChoose={setPayment} />
      <PaymentPicker schedule={schedule} chosen={chosen} onChoose={setPayment} />
      <PaymentTable schedule={schedule} />
    </section>
  );
}
