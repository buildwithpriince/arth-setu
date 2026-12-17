'use client';

import { useState } from 'react';
import { calculateLoan } from '@/lib/finance/plan.js';
import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import { compareFor } from './compareFor';
import { NSFDC_INCOME_LIMIT, OFFICIAL_PAGES, schemeName } from './official';
import styles from './Schemes.module.css';
import SchemeTable from './SchemeTable';

const BANK_RATE = { min: 8, max: 24, step: 0.5 };
const FIRST_CHOICES = { special_group: false, bank_rate_percent: 12 };

function Choices({ choices, change }) {
  const { t } = useLanguage('screens');
  const rate = choices.bank_rate_percent;
  return (
    <div className={styles.choices}>
      <label>
        <b>{t('bank_interest', { rate })}</b>
        <input
          {...BANK_RATE} type="range" value={rate} aria-valuetext={`${rate}%`}
          onChange={(event) => change({ bank_rate_percent: Number(event.target.value) })}
        />
        <small>{t('bank_interest_more')}</small>
      </label>
      <label className={styles.tick}>
        <input
          type="checkbox" checked={choices.special_group}
          onChange={(event) => change({ special_group: event.target.checked })}
        />
        <span><b>{t('ask_special')}</b><small>{t('ask_special_more')}</small></span>
      </label>
    </div>
  );
}

function ToCheck({ options }) {
  const { t } = useLanguage('screens');
  return (
    <div className={styles.checks}>
      {options.map((option) => (
        <div key={option.id}>
          <h3>{schemeName(option)}: {t('check_first')}</h3>
          <ul>{option.reasons.map((reason) => <li key={reason}>{t(`check_${reason}`, { amount: NSFDC_INCOME_LIMIT })}</li>)}</ul>
          <a href={OFFICIAL_PAGES[option.id]} target="_blank" rel="noreferrer">{t('official_page')}</a>
        </div>
      ))}
    </div>
  );
}

// Used by "Schemes" and by the full report, so both always show the same numbers.
export default function SchemeCompare({ answers }) {
  const { language, t } = useLanguage('screens');
  // Lives only here and is gone when the page closes: special_group must never be saved.
  const [choices, setChoices] = useState(FIRST_CHOICES);
  const { options, rules_checked_on } = compareFor(answers, choices);
  const { project_cost } = calculateLoan(answers.margin);
  const date = new Date(rules_checked_on).toLocaleDateString(`${language}-IN`, { dateStyle: 'long' });
  return (
    <section className={styles.card}>
      <h2>{t('schemes_title')}</h2>
      <p className={styles.note}>{t('schemes_intro', { amount: formatRupees(answers.margin) })}</p>
      <Choices choices={choices} change={(changes) => setChoices({ ...choices, ...changes })} />
      <SchemeTable options={options} projectCost={project_cost} />
      <ToCheck options={options} />
      <p className={styles.note}>{t('schemes_note', { date })}</p>
    </section>
  );
}
