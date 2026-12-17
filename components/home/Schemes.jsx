'use client';

import { formatRupees } from '../formatRupees';
import Header from '../Header';
import { useLanguage } from '../language/useLanguage';
import styles from './Home.module.css';
import SchemeTable from './SchemeTable';

export default function Schemes({ options }) {
  const { t } = useLanguage('screens');
  return (
    <>
      <Header />
      <main className={styles.band}>
        <div className={styles.wrap}>
          <h1>{t('schemes_title')}</h1>
          <p className={styles.lead}>{t('schemes_intro', { amount: formatRupees(options[0].own_money) })}</p>
          <SchemeTable options={options} />
          <p className={styles.note}>{t('schemes_note')}</p>
        </div>
      </main>
    </>
  );
}
