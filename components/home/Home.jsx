'use client';

import Link from 'next/link';
import Icon from '../art/Icon';
import Header from '../Header';
import { useLanguage } from '../language/useLanguage';
import styles from './Home.module.css';
import ShopStreet from './ShopStreet';

const STEPS = { how_1: 'pin', how_2: 'shop', how_3: 'day', how_4: 'road' };
// Only pages that work. Add a line here when yours is ready.
const PAGES = [
  { id: 'loan', icon: 'loan', link: '/report' },
  { id: 'area', icon: 'pin', link: '/report/area' },
  { id: 'schemes', icon: 'cmp', link: '/schemes' },
  { id: 'report', icon: 'src', link: '/report/full' },
];

function Steps() {
  const { t } = useLanguage('screens');
  return (
    <ol className={styles.steps}>
      {Object.entries(STEPS).map(([step, icon]) => (
        <li key={step}>
          <Icon name={icon} size={32} />
          <h2>{t(step)}</h2>
          <p>{t(`${step}_more`)}</p>
        </li>
      ))}
    </ol>
  );
}

function Pages() {
  const { t } = useLanguage('screens');
  return (
    <section className={styles.card}>
      <h2>{t('you_get')}</h2>
      <ul className={styles.pages}>
        {PAGES.map(({ id, icon, link }) => (
          <li key={id}>
            <Link href={link}>
              <Icon name={icon} size={30} />
              <span><b>{t(`feature_${id}`)}</b>{t(`feature_${id}_more`)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Home({ examples }) {
  const { t } = useLanguage('screens');
  return (
    <>
      <Header />
      <main className={styles.page}>
        <h1>{t('nav_how')}</h1>
        <p className={styles.lead}>{t('about_intro')}</p>
        <Steps />
        <section className={`${styles.card} ${styles.two}`}>
          <div>
            <h2>{t('example_title')}</h2>
            <p className={styles.lead}>{t('example_more')}</p>
          </div>
          <ShopStreet examples={examples} />
        </section>
        <Pages />
        <section className={styles.card}>
          <h2>{t('end_title')}</h2>
          <p className={styles.lead}>{t('end_intro')} {t('never_invent')}</p>
          <Link className={styles.main} href="/">{t('start')}</Link>
        </section>
        <p className={styles.note}>{t('footer_note')}</p>
      </main>
    </>
  );
}
