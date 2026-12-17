'use client';

import { useEffect, useRef, useState } from 'react';
// Straight from plan.js: lib/finance/index.js would also send zod to the phone.
import { buildPlan } from '@/lib/finance/plan.js';
import { MAX_SAVINGS, MIN_SAVINGS } from '@/lib/finance/schemes.js';
import { formatRupees } from '../formatRupees';
import Header from '../Header';
import { useLanguage } from '../language/useLanguage';
import { answersFromExample, EMPTY_ANSWERS, firstProblem, planInputFrom } from './answers';
import BusinessStep from './BusinessStep';
import ExamplePicker from './ExamplePicker';
import LoanSheet from './LoanSheet';
import styles from './Questions.module.css';
import SalesCheck from './SalesCheck';
import SavingsStep from './SavingsStep';
import VillageStep from './VillageStep';

const STEPS = { village: VillageStep, business: BusinessStep, savings: SavingsStep };
const LIMITS = { min: formatRupees(MIN_SAVINGS), max: formatRupees(MAX_SAVINGS) };

function Steps({ problem, ...stepProps }) {
  const { t } = useLanguage('screens');
  return (
    <>
      <h1>{t('home_question')}</h1>
      <p className={styles.more}>{t('end_intro')}</p>
      {Object.entries(STEPS).map(([name, Step]) => (
        <section key={name} id={name} className={styles.step}>
          <Step {...stepProps} />
          <p className={styles.problem} role="alert">{problem === name && t(`need_${name}`, LIMITS)}</p>
        </section>
      ))}
    </>
  );
}

// Keeps every answer in one place. Each part gets the answers and a way to change them.
export default function Questions({ villages, quickVillages, examples }) {
  const { t } = useLanguage('screens');
  const [answers, setAnswers] = useState(EMPTY_ANSWERS);
  const [problem, setProblem] = useState(null);
  const [showsSales, setShowsSales] = useState(false);
  const top = useRef(null);
  const isFirstShow = useRef(true);

  // Takes the reader, and the screen reader, to the start of the new part.
  useEffect(() => {
    if (isFirstShow.current) {
      isFirstShow.current = false;
      return;
    }
    top.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [showsSales]);

  const change = (changes) => {
    setProblem(null);
    setAnswers((old) => ({ ...old, ...changes, is_example: false }));
  };
  const openExample = (example) => {
    setProblem(null);
    setAnswers(answersFromExample(example));
    setShowsSales(true);
  };
  const submit = (event) => {
    event.preventDefault();
    const found = firstProblem(answers);
    setProblem(found);
    if (found) document.getElementById(found).scrollIntoView();
    else setShowsSales(true);
  };

  const input = planInputFrom(answers);
  const plan = input && buildPlan(input);

  return (
    <>
      <Header><ExamplePicker examples={examples} onChoose={openExample} /></Header>
      <main className={styles.page} ref={top} tabIndex={-1}>
        <form className={styles.columns} onSubmit={submit} noValidate>
          <div>
            {showsSales
              ? <SalesCheck answers={answers} change={change} plan={plan} />
              : <Steps problem={problem} answers={answers} change={change} villages={villages} quickVillages={quickVillages} />}
          </div>
          <LoanSheet plan={plan}>
            {showsSales
              ? <button type="button" className={styles.second} onClick={() => setShowsSales(false)}>{t('change_answers')}</button>
              : <button type="submit" className={styles.main}>{t('make_plan')}</button>}
          </LoanSheet>
        </form>
      </main>
    </>
  );
}
