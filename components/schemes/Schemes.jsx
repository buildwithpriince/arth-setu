'use client';

import { useShops } from '../area/useShops';
import ChatButton from '../chat/ChatButton';
import Header from '../Header';
import { useLanguage } from '../language/useLanguage';
import { reportForChat } from '../report/reportForChat';
import { BUSINESSES, chooseBusiness, LIMITS, savingsAreOk } from '../start/answers';
import SavingsStep from '../start/SavingsStep';
import { changeAnswers, useAnswers } from '../start/useAnswers';
import StepButtons from '../StepButtons';
import SchemeCompare from './SchemeCompare';
import styles from './Schemes.module.css';

function BusinessChoice({ answers }) {
  const { t } = useLanguage('screens');
  return (
    <label className={styles.business}>
      <b>{t('step_business')}</b>
      <select value={answers.category ?? ''} onChange={(event) => changeAnswers(chooseBusiness(answers, event.target.value))}>
        {!answers.category && <option value="">{t('need_business')}</option>}
        {BUSINESSES.map((category) => <option key={category} value={category}>{t(`shop_${category}`)}</option>)}
      </select>
    </label>
  );
}

// Uses the same saved answers as the loan planner, so a change here shows there too.
export default function Schemes() {
  const { t } = useLanguage('screens');
  // null while the saved answers load, so another amount never flashes first.
  const answers = useAnswers(null);
  const isReady = answers && answers.category && savingsAreOk(answers);
  const { counts } = useShops(answers);
  return (
    <>
      <Header />
      <main className={styles.page}>
        <h1>{t('nav_schemes')}</h1>
        {answers && (
          <section className={`${styles.card} ${styles.yours}`}>
            <div><SavingsStep answers={answers} change={changeAnswers} /></div>
            <BusinessChoice answers={answers} />
            {!savingsAreOk(answers) && <p className={styles.problem} role="alert">{t('need_savings', LIMITS)}</p>}
          </section>
        )}
        {isReady && <SchemeCompare answers={answers} />}
      </main>
      <ChatButton report={reportForChat(answers, counts.within10)} />
      <StepButtons />
    </>
  );
}
