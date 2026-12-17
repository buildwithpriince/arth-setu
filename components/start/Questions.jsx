'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
// Straight from plan.js: lib/finance/index.js would also send zod to the phone.
import { buildPlan } from '@/lib/finance/plan.js';
import ChatButton from '../chat/ChatButton';
import Header from '../Header';
import { useLanguage } from '../language/useLanguage';
import StepButtons from '../StepButtons';
import { answersFromExample, firstProblem, LIMITS, planInputFrom } from './answers';
import BusinessStep from './BusinessStep';
import ExamplePicker from './ExamplePicker';
import LoanSheet from './LoanSheet';
import styles from './Questions.module.css';
import SavingsStep from './SavingsStep';
import { changeAnswers, setAnswers, useAnswers } from './useAnswers';
import VillageStep from './VillageStep';
import VoiceFill from './VoiceFill';

const FORM_ID = 'questions';
const STEPS = { village: VillageStep, business: BusinessStep, savings: SavingsStep };

export default function Questions({ villages, quickVillages, examples }) {
  const { t } = useLanguage('screens');
  const router = useRouter();
  const answers = useAnswers();
  const [problem, setProblem] = useState(null);
  // count grows with every spoken village, so the village step starts again with the new name.
  const [spoken, setSpoken] = useState({ name: '', count: 0 });

  const change = (changes) => {
    setProblem(null);
    changeAnswers(changes);
  };
  const showVillage = (name) => setSpoken(({ count }) => ({ name, count: count + 1 }));
  const openExample = (example) => {
    setAnswers(answersFromExample(example));
    router.push('/report');
  };
  const submit = (event) => {
    event.preventDefault();
    const found = firstProblem(answers);
    setProblem(found);
    if (found) document.getElementById(found).scrollIntoView();
    else router.push('/report');
  };

  const input = planInputFrom(answers);

  return (
    <>
      <Header><ExamplePicker examples={examples} onChoose={openExample} /></Header>
      <main className={styles.page}>
        <form id={FORM_ID} className={styles.columns} onSubmit={submit} noValidate>
          <div>
            <h1>{t('home_question')}</h1>
            <p className={styles.more}>{t('end_intro')}</p>
            <VoiceFill villages={villages} answers={answers} change={change} showVillage={showVillage} />
            {Object.entries(STEPS).map(([name, Step]) => (
              <section key={name} id={name} className={styles.step}>
                <Step
                  key={name === 'village' ? spoken.count : name} spokenName={spoken.name}
                  answers={answers} change={change} villages={villages} quickVillages={quickVillages}
                />
                <p className={styles.problem} role="alert">{problem === name && t(`need_${name}`, LIMITS)}</p>
              </section>
            ))}
          </div>
          <LoanSheet plan={input && buildPlan(input)} />
        </form>
      </main>
      {/* No report yet, so the chat explains the words we use. */}
      <ChatButton report={null} />
      {/* Its Next button sends the form above, so a missing answer is shown first. */}
      <StepButtons form={FORM_ID} />
    </>
  );
}
