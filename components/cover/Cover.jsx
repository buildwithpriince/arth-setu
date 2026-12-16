'use client';

import Link from 'next/link';
import { useState } from 'react';
import { formatRupees } from '../formatRupees';
import { LANGUAGE_NAMES } from '../language/translate';
import { useLanguage } from '../language/useLanguage';
import StatusLabel from '../StatusLabel';
import styles from './Cover.module.css';
import Kite from './Kite';

const FIRST_SHOWN = 1;

// examples and sales come from app/page.js, where our real code calculates them.
export default function Cover({ examples, sales }) {
  const { language, setLanguage, t } = useLanguage('screens');
  const [chosen, setChosen] = useState(FIRST_SHOWN);
  const { status } = examples[chosen];

  return (
    <main className={styles.cover}>
      <p className={styles.name}>{t('app_name')}</p>
      <div className={styles.row} role="group" aria-label={t('choose_language')}>
        {Object.entries(LANGUAGE_NAMES).map(([code, name]) => (
          <button
            key={code}
            className={styles.language}
            lang={code}
            aria-pressed={code === language}
            onClick={() => setLanguage(code)}
          >
            {name}
          </button>
        ))}
      </div>

      <h1 className={styles.question}>{t('cover_question')}</h1>
      <Kite status={status} />
      <StatusLabel status={status} />
      <div className={styles.row} role="group" aria-label={t('choose_loan')}>
        {examples.map((example, index) => (
          <button
            key={example.loan}
            className={styles.loan}
            aria-pressed={index === chosen}
            onClick={() => setChosen(index)}
          >
            {formatRupees(example.loan)}
          </button>
        ))}
      </div>
      <p className={styles.note}>{t('cover_example', { sales: formatRupees(sales) })}</p>

      <Link className={styles.start} href="/start">
        {t('start')}
      </Link>
    </main>
  );
}
