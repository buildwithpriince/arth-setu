'use client';

import Link from 'next/link';
import { buildPlan } from '@/lib/finance/plan.js';
import Header from '../Header';
import { useLanguage } from '../language/useLanguage';
import { firstProblem, LIMITS, planInputFrom } from '../start/answers';
import { useAnswers } from '../start/useAnswers';
import styles from './Report.module.css';

// Someone may open this page before answering, for example from the menu.
function AnswerFirst({ problem }) {
  const { t } = useLanguage('screens');
  return (
    <section className={styles.card}>
      <h1>{t(`need_${problem}`, LIMITS)}</h1>
      <Link className={styles.button} href="/">{t('start')}</Link>
    </section>
  );
}

// For 'other', the user's own words. They may be empty.
export function businessName(answers, t) {
  return answers.category === 'other' ? answers.business_name.trim() : t(`shop_${answers.category}`);
}

function Title({ answers, otherPage }) {
  const { t } = useLanguage('screens');
  const village = answers.village.name;
  const business = businessName(answers, t);
  return (
    <>
      <div className={styles.top}>
        <h1>{business ? t('result_title', { business, village }) : t('result_other', { village })}</h1>
        <div className={styles.links}>
          <Link className={styles.button} href={otherPage.href}>{t(otherPage.label)}</Link>
          <Link className={styles.button} href="/">{t('change_answers')}</Link>
        </div>
      </div>
      <p className={styles.note}>{answers.is_example && t('example_note')} {t('estimate_note')}</p>
    </>
  );
}

// Shared by the loan planner, "Your area" and the full report. children is a function that gets the answers and the plan.
export default function ReportFrame({ otherPage, children }) {
  // null while the saved answers load, so "choose your village" never flashes by mistake.
  const answers = useAnswers(null);
  const problem = answers && firstProblem(answers);
  const isReady = answers && !problem;
  return (
    <>
      <Header />
      <main className={styles.page}>
        {problem && <AnswerFirst problem={problem} />}
        {isReady && <Title answers={answers} otherPage={otherPage} />}
        {isReady && children(answers, buildPlan(planInputFrom(answers)))}
      </main>
    </>
  );
}
