'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useLanguage } from '../language/useLanguage';
import ReportFrame from '../report/ReportFrame';
import styles from './Area.module.css';
import { villagesAround } from './around';
import Tips from './Tips';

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

function ProvenanceBadge({ geoData }) {
  if (!geoData) return null;
  const source = geoData.data_source;
  const coverage = geoData.osm_coverage_level;
  let text = 'Live OpenStreetMap';
  if (coverage === 'low' || coverage === 'none') {
    text = 'Map Data Sparse — Verify Locally';
  } else if (source === 'cached_fresh' || source === 'supabase_fallback') {
    const stamp = geoData.retrieved_at ? new Date(geoData.retrieved_at).toLocaleDateString() : '';
    text = `Saved Cache • ${stamp}`;
  } else if (source === 'overpass_unavailable') {
    text = 'Map Data Unavailable — Verify Locally';
  }

  return (
    <span
      style={{
        display: 'inline-block',
        padding: '4px 10px',
        borderRadius: 999,
        fontSize: '0.8rem',
        fontWeight: 600,
        background: coverage === 'adequate' ? '#DCFCE7' : '#FEF3C7',
        color: coverage === 'adequate' ? '#14532D' : '#92400E',
        marginBottom: 10,
      }}
    >
      {text}
    </span>
  );
}

function Facts({ geoData, shopsYouKnow, loading }) {
  const { t } = useLanguage('screens');
  const knowsShops = shopsYouKnow !== null && shopsYouKnow !== undefined;
  const count5 = loading ? '…' : (geoData ? geoData.competitors_5km?.length ?? 0 : '…');
  const count10 = loading ? '…' : (geoData ? geoData.competitors_10km?.length ?? 0 : '…');
  const anchorsCount = loading ? '…' : (geoData ? geoData.demand_anchors_10km?.length ?? 0 : '…');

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
        <Fact name={t('shops_within_5km') || 'Mapped shops within 5 km'} value={count5} quality="measured" note="Overture Maps & Foursquare" />
        <Fact name={t('shops_within_10km') || 'Mapped shops within 10 km'} value={count10} quality="measured" note="Overture Maps & Foursquare" />
        <Fact name={t('demand_anchors') || 'Schools, markets & clinics (10 km)'} value={anchorsCount} quality="measured" note="Overture Maps & Foursquare" />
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
  const [geoState, setGeoState] = useState({ url: null, data: null });
  const area = villagesAround(villages, answers.village);

  const v = answers.village;
  const code = v?.village_code || v?.code || '';
  const cat = answers.category || 'custom';
  const userCount = answers.shops_user_count ?? '';
  const url =
    v && Number.isFinite(Number(v.lat)) && Number.isFinite(Number(v.lon))
      ? `/api/shops?lat=${encodeURIComponent(v.lat)}&lon=${encodeURIComponent(v.lon)}&category=${encodeURIComponent(cat)}&village_code=${encodeURIComponent(code)}&user_count=${encodeURIComponent(userCount)}`
      : null;

  useEffect(() => {
    if (!url) return undefined;
    let active = true;
    fetch(url)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active) setGeoState({ url, data });
      })
      .catch(() => {
        if (active) setGeoState({ url, data: null });
      });

    return () => {
      active = false;
    };
  }, [url]);

  const loading = Boolean(url && geoState.url !== url);
  const geoData = url && geoState.url === url ? geoState.data : null;
  const isSparse = !loading && geoData && (geoData.osm_coverage_level === 'low' || geoData.osm_coverage_level === 'none');

  return (
    <>
      <section className={`${styles.card} ${styles.two}`}>
        <VillageMap village={answers.village} geoData={geoData} />
        <div>
          <h2>{t('area_title')}</h2>
          <ProvenanceBadge geoData={geoData} />
          {isSparse && (
            <p
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                background: '#FEF3C7',
                color: '#92400E',
                fontSize: '0.9rem',
                marginBottom: 12,
              }}
            >
              {t('no_shops_on_map') || 'No shops on the map'}
            </p>
          )}
          <Facts geoData={geoData} shopsYouKnow={answers.shops_user_count} loading={loading} />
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
