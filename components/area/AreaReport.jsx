'use client';

import dynamic from 'next/dynamic';
import { useLanguage } from '../language/useLanguage';
import ReportFrame from '../report/ReportFrame';
import styles from './Area.module.css';
import { villagesAround } from './around';
import Tips from './Tips';
import { useShops } from './useShops';

const VillageMap = dynamic(() => import('./VillageMap'), { ssr: false });

function Fact({ name, value, quality, note }) {
  return (
    <li>
      <span>{name}</span>
      <b>{value}</b>
      <small className={styles[quality]}>{note}</small>
    </li>
  );
}

function MapFact({ name, value, loading }) {
  const { t } = useLanguage('screens');
  if (!loading && value === null) return <Fact name={name} value={t('not_available')} quality="missing" note={t('missing_note')} />;
  return <Fact name={name} value={loading ? '…' : value} quality="measured" note="Overture Maps & Foursquare" />;
}

function Facts({ counts, shopsYouKnow, loading }) {
  const { t } = useLanguage('screens');
  const knowsShops = shopsYouKnow !== null && shopsYouKnow !== undefined;

  return (
    <div>
      {loading && (
        <p style={{ fontSize: '0.9rem', color: '#4B5563', marginBottom: 8 }}>
          {t('checking_nearby_shops') || 'Checking nearby shops and landmarks...'}
        </p>
      )}
      <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: '#14532D', margin: '0 0 6px' }}>
        {t('osm_data_heading') || 'Places data: Overture Maps & Foursquare'}
      </h4>
      <ul className={styles.facts}>
        <MapFact name={t('shops_within_5km')} value={counts.within5} loading={loading} />
        <MapFact name={t('shops_within_10km')} value={counts.within10} loading={loading} />
        <MapFact name={t('demand_anchors')} value={counts.places} loading={loading} />
      </ul>
      <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: '#92400E', margin: '14px 0 6px' }}>
        {t('your_local_input_heading') || 'Your Local Input'}
      </h4>
      <ul className={styles.facts}>
        <Fact
          name={t('shops_you_told_us') || 'Shops you told us about'}
          value={knowsShops ? shopsYouKnow : (t('skipped') || 'Skipped')}
          quality={knowsShops ? 'you' : 'missing'}
          note={t('shops_you_told_us_note') || 'Entered by you in Step 1 — kept separate from map data'}
        />
      </ul>
    </div>
  );
}

function Nearest({ places }) {
  const { t } = useLanguage('screens');
  return (
    <>
      <h3>{t('nearest_villages')}</h3>
      <ul className={styles.nearest}>
        {places.map(({ code, name, km }) => (
          <li key={code}>
            <span>{name}</span>
            <b>{km.toFixed(1)} km</b>
          </li>
        ))}
      </ul>
    </>
  );
}

export function Area({ answers, villages }) {
  const { t } = useLanguage('screens');
  const { geoData, loading, counts } = useShops(answers);
  const area = villagesAround(villages, answers.village);

  return (
    <>
      <section className={`${styles.card} ${styles.two}`}>
        <VillageMap village={answers.village} geoData={geoData} />
        <div>
          <h2>{t('area_title')}</h2>
          {counts.within10 === 0 && <p className={styles.noShops}>{t('no_shops_on_map')}</p>}
          <Facts counts={counts} shopsYouKnow={answers.shops_user_count} loading={loading} />
          {area.nearest.length > 0 && <Nearest places={area.nearest} />}
        </div>
      </section>
      <Tips category={answers.category} answers={answers} />
    </>
  );
}

export default function AreaReport({ villages }) {
  return (
    <ReportFrame>
      {(answers) => <Area answers={answers} villages={villages} />}
    </ReportFrame>
  );
}
