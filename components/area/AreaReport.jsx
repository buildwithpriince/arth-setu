'use client';

import { useLanguage } from '../language/useLanguage';
import ReportFrame from '../report/ReportFrame';
import styles from './Area.module.css';
import { villagesAround } from './around';
import Tips from './Tips';
import VillageMap from './VillageMap';

function Fact({ name, value, quality, note }) {
  return (
    <li>
      <span>{name}</span>
      <b>{value}</b>
      <small className={styles[quality]}>{note}</small>
    </li>
  );
}

function Facts({ area, shopsYouKnow }) {
  const { t } = useLanguage('screens');
  const knowsShops = shopsYouKnow !== null;
  return (
    <ul className={styles.facts}>
      <Fact name={t('villages_within', { km: 5 })} value={area.within5} quality="measured" note={t('measured_map')} />
      <Fact name={t('villages_within', { km: 10 })} value={area.within10} quality="measured" note={t('measured_map')} />
      {/* null means "not known". It is never shown as 0. */}
      <Fact
        name={t('similar_shops')} value={knowsShops ? shopsYouKnow : t('not_available')}
        quality={knowsShops ? 'you' : 'missing'} note={t(knowsShops ? 'you_know_best' : 'missing_note')}
      />
      <Fact name={t('people_nearby')} value={t('not_available')} quality="missing" note={t('missing_note')} />
    </ul>
  );
}

function Nearest({ places }) {
  const { t } = useLanguage('screens');
  return (
    <>
      <h3>{t('nearest_villages')}</h3>
      <ul className={styles.nearest}>
        {places.map(({ code, name, km }) => <li key={code}><span>{name}</span><b>{km.toFixed(1)} km</b></li>)}
      </ul>
    </>
  );
}

// Used by this page and by the full report.
export function Area({ answers, plan, villages }) {
  const { t } = useLanguage('screens');
  const area = villagesAround(villages, answers.village);
  return (
    <>
      <section className={`${styles.card} ${styles.two}`}>
        <VillageMap area={area} />
        <div>
          <h2>{t('area_title')}</h2>
          <Facts area={area} shopsYouKnow={answers.shops_user_count} />
          {area.nearest.length > 0 && <Nearest places={area.nearest} />}
        </div>
      </section>
      <Tips answers={answers} plan={plan} />
    </>
  );
}

export default function AreaReport({ villages }) {
  return (
    <ReportFrame otherPage={{ href: '/report/full', label: 'nav_report' }}>
      {(answers, plan) => <Area answers={answers} plan={plan} villages={villages} />}
    </ReportFrame>
  );
}
