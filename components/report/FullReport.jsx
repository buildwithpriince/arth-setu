'use client';

import Link from 'next/link';
import { Area } from '../area/AreaReport';
import ReadAloud from '../extras/ReadAloud';
import SavePdf from '../extras/SavePdf';
import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import SchemeCompare from '../schemes/SchemeCompare';
import BudgetSplit from './BudgetSplit';
import KeyNumbers from './KeyNumbers';
import { Totals } from './Payments';
import PaymentTable from './PaymentTable';
import RepayAnswer from './RepayAnswer';
import styles from './Report.module.css';
import ReportFrame, { businessName } from './ReportFrame';
import Sources from './Sources';

// Comes first, because it is the question the user came with.
function CanRepay({ plan }) {
  const { t } = useLanguage('screens');
  return (
    <section className={`${styles.card} ${styles.answer}`}>
      <h2>{t('can_repay')}</h2>
      {plan.sales_target && <RepayAnswer plan={plan} />}
      {!plan.affordability && (
        <div><p>{t('add_sales')}</p><Link className={styles.button} href="/report">{t('nav_loan')}</Link></div>
      )}
    </section>
  );
}

function PaymentSummary({ plan }) {
  const { t } = useLanguage('screens');
  return (
    <section className={styles.card}>
      <h2>{t('feature_roadmap')}</h2>
      <Totals plan={plan} />
      <PaymentTable schedule={plan.schedule} />
    </section>
  );
}

// The bank or agency will ask about these, so they can be checked in one place.
function WhatYouTold({ answers }) {
  const { t } = useLanguage('screens');
  // An empty answer is shown as "not known", never as 0.
  const money = (amount) => (amount === undefined ? t('not_yet') : formatRupees(amount));
  const rows = {
    your_village: answers.village.name,
    step_business: businessName(answers, t) || t('shop_other'),
    your_savings: money(answers.margin),
    similar_shops: answers.shops_user_count ?? t('dont_know'),
    ask_profit: money(answers.profit_per_100),
    ask_costs: money(answers.monthly_fixed_cost),
    ask_month_sales: money(answers.expected_monthly_sales),
  };
  return (
    <section className={styles.card}>
      <h2>{t('told_title')}</h2>
      <dl className={styles.told}>
        {Object.entries(rows).map(([key, value]) => <div key={key}><dt>{t(key)}</dt><dd>{value}</dd></div>)}
      </dl>
    </section>
  );
}

export default function FullReport({ villages }) {
  return (
    <ReportFrame>
      {(answers, plan) => (
        <>
          <div className={styles.save}><SavePdf /><ReadAloud plan={plan} /></div>
          <CanRepay plan={plan} />
          <KeyNumbers plan={plan} />
          <PaymentSummary plan={plan} />
          <BudgetSplit category={answers.category} plan={plan} />
          <SchemeCompare answers={answers} />
          <Area answers={answers} villages={villages} />
          <WhatYouTold answers={answers} />
          <Sources category={answers.category} />
        </>
      )}
    </ReportFrame>
  );
}
