'use client';

import { useEffect, useRef, useState } from 'react';
import { buildPlan } from '@/lib/finance/plan.js';
import { MAX_SAVINGS, MIN_SAVINGS } from '@/lib/finance/schemes.js';
import { formatRupees } from '../formatRupees';
import Header from '../Header';
import { useLanguage } from '../language/useLanguage';
import { EMPTY_ANSWERS, planInputFrom, problemIn, STEPS } from './answers';
import BusinessStep from './BusinessStep';
import { SalesStep, SavingsStep, ShopsStep } from './NumberSteps';
import PlanSoFar from './PlanSoFar';
import styles from './Questions.module.css';
import Result from './Result';
import VillageStep from './VillageStep';

const SCREENS = { village: VillageStep, business: BusinessStep, savings: SavingsStep, shops: ShopsStep, sales: SalesStep };
const LIMITS = { min: formatRupees(MIN_SAVINGS), max: formatRupees(MAX_SAVINGS) };

function Progress({ step, onGo }) {
  const { t } = useLanguage('screens');
  return (
    <ol className={styles.progress} aria-label={t('step_of', { number: step + 1, total: STEPS.length })}>
      {STEPS.map((name, index) => (
        <li key={name}>
          {/* Only earlier questions open, so nobody skips one. */}
          <button type="button" disabled={index > step} aria-current={index === step ? 'step' : undefined} onClick={() => onGo(index)}>
            {index + 1}. {t(`step_${name}`)}
          </button>
        </li>
      ))}
    </ol>
  );
}

// Keeps every answer in one place. Each step gets the answers and a way to change them.
export default function Questions({ villages }) {
  const { t } = useLanguage('screens');
  const [answers, setAnswers] = useState(EMPTY_ANSWERS);
  const [step, setStep] = useState(0);
  const [problem, setProblem] = useState(null);
  const top = useRef(null);
  const isFirstShow = useRef(true);

  // Takes the reader, and the screen reader, to the start of each new question.
  useEffect(() => {
    if (isFirstShow.current) {
      isFirstShow.current = false;
      return;
    }
    top.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [step]);

  const goTo = (next) => {
    setProblem(null);
    setStep(next);
  };
  const change = (changes) => {
    setProblem(null);
    setAnswers((old) => ({ ...old, ...changes }));
  };
  const submit = (event) => {
    event.preventDefault();
    const found = problemIn(STEPS[step], answers);
    if (found) setProblem(found);
    else goTo(step + 1);
  };

  const input = planInputFrom(answers);
  const plan = input && buildPlan(input);
  const Screen = SCREENS[STEPS[step]];

  return (
    <>
      <Header />
      <main className={styles.page} ref={top} tabIndex={-1}>
        {Screen ? (
          <div className={styles.columns}>
            <form onSubmit={submit} noValidate>
              <Progress step={step} onGo={goTo} />
              <Screen answers={answers} change={change} plan={plan} villages={villages} />
              <p className={styles.problem} role="alert">{problem && t(problem, LIMITS)}</p>
              <div className={styles.move}>
                {step > 0 && <button type="button" className={styles.second} onClick={() => goTo(step - 1)}>{t('back')}</button>}
                <button type="submit" className={styles.main}>{t(step === STEPS.length - 1 ? 'see_result' : 'next')}</button>
              </div>
            </form>
            <PlanSoFar answers={answers} plan={plan} />
          </div>
        ) : (
          <Result answers={answers} plan={plan} onChange={() => goTo(0)} />
        )}
      </main>
    </>
  );
}
