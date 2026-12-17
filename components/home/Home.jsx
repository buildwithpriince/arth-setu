'use client';

import Link from 'next/link';
import Icon from '../art/Icon';
import { longStreet } from '../art/drawings';
import Header from '../Header';
import { useLanguage } from '../language/useLanguage';
import styles from './Home.module.css';
import LoanPlanner from './LoanPlanner';
import ShopStreet from './ShopStreet';

// Only features that work. Add a line here when yours is ready.
const FEATURES = [
  { id: 'loan', icon: 'loan', link: '/' },
  { id: 'sales', icon: 'day', link: '/report' },
  { id: 'roadmap', icon: 'road', link: '/report' },
  { id: 'area', icon: 'pin', link: '/report/area' },
  { id: 'advice', icon: 'tip', link: '/report/area' },
  { id: 'schemes', icon: 'cmp', link: '/schemes' },
];
const STEPS = ['how_1', 'how_2', 'how_3', 'how_4'];
const LONG_STREET = { __html: longStreet() };

function Hero({ t, examples }) {
  return (
    <div className={`${styles.wrap} ${styles.hero}`}>
      <div>
        <h1>{t('nav_how')}</h1>
        <p className={styles.lead}>{t('home_intro')}</p>
        <div className={styles.buttons}>
          <Link className={styles.main} href="/">{t('start')}</Link>
        </div>
      </div>
      <ShopStreet examples={examples} />
    </div>
  );
}

function Feature({ t, id, icon, link }) {
  return (
    <li>
      <Link href={link}>
        <Icon name={icon} size={32} />
        <h3>{t(`feature_${id}`)}</h3>
        <p>{t(`feature_${id}_more`)}</p>
      </Link>
    </li>
  );
}

export default function Home({ examples }) {
  const { t } = useLanguage('screens');
  return (
    <>
      <Header />
      <main>
        <Hero t={t} examples={examples} />
        <section className={`${styles.band} ${styles.white}`}>
          <div className={styles.wrap}>
            <h2>{t('how_title')}</h2>
            <ol className={styles.steps}>
              {STEPS.map((step) => <li key={step}><h3>{t(step)}</h3><p>{t(`${step}_more`)}</p></li>)}
            </ol>
          </div>
        </section>
        <section className={styles.band}>
          <div className={styles.wrap}>
            <h2>{t('features_title')}</h2>
            <p className={styles.lead}>{t('features_intro')}</p>
            <ul className={styles.features}>
              {FEATURES.map((feature) => <Feature key={feature.id} t={t} {...feature} />)}
            </ul>
          </div>
        </section>
        <LoanPlanner />
        <section className={styles.end}>
          <h2>{t('end_title')}</h2>
          <p>{t('end_intro')}</p>
          <Link className={styles.main} href="/">{t('start')}</Link>
          <svg viewBox="0 0 1600 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true" dangerouslySetInnerHTML={LONG_STREET} />
        </section>
      </main>
      <footer className={styles.footer}>
        <div className={styles.wrap}><b>{t('app_name')}</b><p>{t('footer_note')}</p></div>
      </footer>
    </>
  );
}
