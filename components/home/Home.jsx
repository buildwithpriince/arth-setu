'use client';

import Link from 'next/link';
import Icon from '../art/Icon';
import { longStreet } from '../art/drawings';
import { formatRupees } from '../formatRupees';
import Header from '../Header';
import { useLanguage } from '../language/useLanguage';
import AreaMap from './AreaMap';
import styles from './Home.module.css';
import LoanPlanner from './LoanPlanner';
import SchemeTable from './SchemeTable';
import ShopStreet from './ShopStreet';

const POINTS = { point_loan: 'loan', point_roadmap: 'road', point_schemes: 'cmp', point_sales: 'day', point_area: 'pin', point_advice: 'tip' };
// A feature without a link shows "Coming soon". Add its link when it works.
const FEATURES = [
  { id: 'loan', icon: 'loan', link: '#loan' },
  { id: 'roadmap', icon: 'road', link: '#loan' },
  { id: 'schemes', icon: 'cmp', link: '#schemes' },
  { id: 'area', icon: 'pin', link: '#area' },
  { id: 'sales', icon: 'day', link: '/start' },
  { id: 'advice', icon: 'tip' },
  { id: 'ask', icon: 'ask' },
  { id: 'speak', icon: 'mic' },
  { id: 'pdf', icon: 'pdf' },
];
const STEPS = ['how_1', 'how_2', 'how_3', 'how_4'];
const LONG_STREET = { __html: longStreet() };

function Hero({ t, examples }) {
  return (
    <div className={`${styles.wrap} ${styles.hero}`}>
      <div>
        <h1>{t('home_question')}</h1>
        <p className={styles.lead}>{t('home_intro')}</p>
        <div className={styles.buttons}>
          <Link className={styles.main} href="/start">{t('start')}</Link>
          <a className={styles.second} href="#features">{t('see_features')}</a>
        </div>
        <ul className={styles.points}>
          {Object.entries(POINTS).map(([key, icon]) => <li key={key}><Icon name={icon} />{t(key)}</li>)}
        </ul>
      </div>
      <ShopStreet examples={examples} />
    </div>
  );
}

function Feature({ t, id, icon, link }) {
  const inside = (
    <>
      <Icon name={icon} size={32} />
      <h3>{t(`feature_${id}`)}</h3>
      <p>{t(`feature_${id}_more`)}</p>
      {!link && <small>{t('coming_soon')}</small>}
    </>
  );
  return <li>{link ? <a href={link}>{inside}</a> : <div>{inside}</div>}</li>;
}

export default function Home({ examples, areas, schemes }) {
  const { t } = useLanguage('screens');
  return (
    <>
      <Header />
      <main>
        <Hero t={t} examples={examples} />
        <section className={`${styles.band} ${styles.white}`} id="features">
          <div className={styles.wrap}>
            <h2>{t('features_title')}</h2>
            <p className={styles.lead}>{t('features_intro')}</p>
            <ul className={styles.features}>
              {FEATURES.map((feature) => <Feature key={feature.id} t={t} {...feature} />)}
            </ul>
          </div>
        </section>
        <section className={styles.band} id="how">
          <div className={styles.wrap}>
            <h2>{t('how_title')}</h2>
            <ol className={styles.steps}>
              {STEPS.map((step) => <li key={step}><h3>{t(step)}</h3><p>{t(`${step}_more`)}</p></li>)}
            </ol>
          </div>
        </section>
        <LoanPlanner />
        <section className={`${styles.band} ${styles.white}`} id="schemes">
          <div className={styles.wrap}>
            <h2>{t('schemes_title')}</h2>
            <p className={styles.lead}>{t('schemes_intro', { amount: formatRupees(schemes[0].own_money) })}</p>
            <SchemeTable options={schemes} />
            <p className={styles.note}>{t('schemes_note')}</p>
          </div>
        </section>
        <AreaMap areas={areas} />
        <section className={styles.end}>
          <h2>{t('end_title')}</h2>
          <p>{t('end_intro')}</p>
          <Link className={styles.main} href="/start">{t('start')}</Link>
          <svg viewBox="0 0 1600 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true" dangerouslySetInnerHTML={LONG_STREET} />
        </section>
      </main>
      <footer className={styles.footer}>
        <div className={styles.wrap}><b>{t('app_name')}</b><p>{t('footer_note')}</p></div>
      </footer>
    </>
  );
}
