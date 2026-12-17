'use client';

import Link from 'next/link';
import { buildPlan } from '@/lib/finance/plan.js';
import Header from '../Header';
import { useLanguage } from '../language/useLanguage';
import { firstProblem, LIMITS, planInputFrom } from '../start/answers';
import { changeAnswers, useAnswers } from '../start/useAnswers';
import BudgetSplit from './BudgetSplit';
import KeyNumbers from './KeyNumbers';
import Payments from './Payments';
import styles from './Report.module.css';
import SalesCheck from './SalesCheck';

function Report({ answers }) {
  const { t } = useLanguage('screens');
  const plan = buildPlan(planInputFrom(answers));
  return (
    <>
      <div className={styles.top}>
        <h1>{t('result_title', { business: t(`shop_${answers.category}`), village: answers.village.name })}</h1>
        <Link className={styles.button} href="/">{t('change_answers')}</Link>
      </div>
      <p className={styles.note}>{answers.is_example && t('example_note')} {t('estimate_note')}</p>
      <KeyNumbers plan={plan} />
      <SalesCheck answers={answers} change={changeAnswers} plan={plan} />
      <Payments plan={plan} change={changeAnswers} />
      {plan.budget_split && <BudgetSplit plan={plan} />}
    </>
  );
}

// Someone may open this page before answering, for example from a saved link.
function AnswerFirst({ problem }) {
  const { t } = useLanguage('screens');
  return (
    <section className={styles.card}>
      <h1>{t(`need_${problem}`, LIMITS)}</h1>
      <Link className={styles.button} href="/">{t('start')}</Link>
    </section>
  );
}

export default function LoanReport() {
  // null while the saved answers load, so "choose your village" never flashes by mistake.
  const answers = useAnswers(null);
  const problem = answers && firstProblem(answers);
  return (
    <>
      <Header />
      <main className={styles.page}>
        {problem && <AnswerFirst problem={problem} />}
        {answers && !problem && <Report answers={answers} />}
      </main>
    </>
  );
}
