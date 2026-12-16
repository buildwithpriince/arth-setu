'use client';

import { useState } from 'react';
// Straight from plan.js: lib/finance/index.js would also send zod to the phone.
import { buildPlan } from '@/lib/finance/plan.js';
import LoanBridge from '../bridge/LoanBridge';
import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import styles from './Home.module.css';

const SAVINGS = [5000, 10000, 12000, 14000, 20000, 30000, 50000, 75000, 100000, 150000, 200000, 300000, 400000, 500000];
const QUICK_SAVINGS = [12000, 50000, 100000, 200000];
const FIRST_FULL_PAYMENT = 2;

function paymentText(t, schedule, index) {
  const { payment, interest, principal, phase } = schedule[index];
  const line = t('payment_line', {
    number: index + 1, total: schedule.length, months: (index + 1) * 3, amount: formatRupees(payment),
  });
  const more = phase === 'interest_only'
    ? t('payment_interest_only')
    : t('payment_split', { interest: formatRupees(interest), payback: formatRupees(principal) });
  return <><b>{line}</b> {more}</>;
}

function PaymentPicker({ schedule, chosen, onChoose }) {
  const { t } = useLanguage('screens');
  const last = schedule.length - 1;
  return (
    <>
      <div className={styles.picker}>
        <button aria-label={t('earlier_payment')} onClick={() => onChoose(Math.max(0, chosen - 1))}>−</button>
        <input
          type="range" min="0" max={last} value={chosen} aria-label={t('choose_payment')}
          onChange={(event) => onChoose(Number(event.target.value))}
        />
        <button aria-label={t('later_payment')} onClick={() => onChoose(Math.min(last, chosen + 1))}>+</button>
      </div>
      <p className={styles.paymentLine} aria-live="polite">{paymentText(t, schedule, chosen)}</p>
      <p className={styles.key}>
        <span><i style={{ background: 'var(--sun)' }} />{t('interest')}</span>
        <span><i style={{ background: 'var(--brand)' }} />{t('pays_back')}</span>
      </p>
    </>
  );
}

export default function LoanPlanner() {
  const { t } = useLanguage('screens');
  const [savings, setSavings] = useState(100000);
  const [payment, setPayment] = useState(FIRST_FULL_PAYMENT);
  const plan = buildPlan({ margin: savings, category: 'retail' });
  const { scheme, schedule } = plan;
  // A small loan has 12 payments, not 28, so the choice may be past its end.
  const chosen = Math.min(payment, schedule.length - 1);
  const numbers = {
    total_cost: plan.project_cost,
    loan_to_ask: plan.loan_amount,
    payment_3_months: plan.quarterly_instalment,
    total_interest: plan.total_interest,
  };

  return (
    <section className={styles.river} id="loan">
      <div className={styles.wrap}>
        <h2>{t('loan_title')}</h2>
        <p className={styles.lead}>{t('loan_intro')}</p>
        <div className={styles.planner}>
          <div>
            <label htmlFor="savings">{t('how_much_saved')}</label>
            <p className={styles.savings}>{formatRupees(savings)}</p>
            <input
              id="savings" type="range" min="0" max={SAVINGS.length - 1} value={SAVINGS.indexOf(savings)}
              aria-valuetext={formatRupees(savings)}
              onChange={(event) => setSavings(SAVINGS[event.target.value])}
            />
            <div className={styles.pills}>
              {QUICK_SAVINGS.map((amount) => (
                <button key={amount} aria-pressed={amount === savings} onClick={() => setSavings(amount)}>
                  {formatRupees(amount)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <dl className={styles.numbers}>
              {Object.entries(numbers).map(([key, amount]) => (
                <div key={key}><dt>{t(key)}</dt><dd>{formatRupees(amount)}</dd></div>
              ))}
            </dl>
            <p>
              {t('scheme_line', { scheme: scheme.name, rate: scheme.annual_rate_percent, years: scheme.total_quarters / 4 })}{' '}
              {plan.extra_cash_needed > 0 && t('extra_cash', { amount: formatRupees(plan.extra_cash_needed) })}
            </p>
          </div>
        </div>
        <PaymentPicker schedule={schedule} chosen={chosen} onChoose={setPayment} />
      </div>
      <LoanBridge schedule={schedule} chosen={chosen} onChoose={setPayment} />
    </section>
  );
}
