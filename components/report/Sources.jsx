'use client';

import { exampleSplit } from '@/lib/finance/budget-examples.js';
import { useLanguage } from '../language/useLanguage';
import { OFFICIAL_PAGES } from '../schemes/official';
import styles from './Report.module.css';

// Every number in the report comes from one of these. Only the ones with a page get a link.
export default function Sources({ category }) {
  const { t } = useLanguage('screens');
  const example = exampleSplit(category, 1);
  const sources = [
    { text: 'source_you' },
    { text: 'source_code' },
    { text: 'source_loan', link: OFFICIAL_PAGES.nsfdc },
    { text: 'source_mudra', link: OFFICIAL_PAGES.mudra },
    { text: 'source_pmegp', link: OFFICIAL_PAGES.pmegp },
    { text: 'source_map' },
    ...(example ? [{ text: 'source_budget', link: example.link }] : []),
  ];
  return (
    <section className={styles.card}>
      <h2>{t('sources_title')}</h2>
      <ul className={styles.sources}>
        {sources.map(({ text, link }) => (
          <li key={text}>
            {t(text)} {link && <a href={link} target="_blank" rel="noreferrer">{t('official_page')}</a>}
          </li>
        ))}
      </ul>
      <p className={styles.note}>{t('never_invent')}</p>
    </section>
  );
}
