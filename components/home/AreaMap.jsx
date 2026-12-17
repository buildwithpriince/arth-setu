'use client';

import { useState } from 'react';
import { plainShop } from '../art/drawings';
import { useLanguage } from '../language/useLanguage';
import styles from './Home.module.css';

const PX_PER_KM = 20.5;
const CENTRE = { x: 310, y: 235 };

function Ring({ km, colour, fill }) {
  return (
    <>
      <circle cx={CENTRE.x} cy={CENTRE.y} r={km * PX_PER_KM} fill={fill} stroke={colour} strokeWidth="2.5" strokeDasharray="9 7" />
      <text x={CENTRE.x} y={CENTRE.y + km * PX_PER_KM - 8} textAnchor="middle" fontSize="16" fontWeight="700" fill={colour}>
        {km} km
      </text>
    </>
  );
}

function Village({ dot }) {
  const x = CENTRE.x + dot.east * PX_PER_KM;
  const y = CENTRE.y - dot.north * PX_PER_KM;
  return (
    <>
      <circle cx={x} cy={y} r={dot.near ? 4.5 : 3} fill={dot.near ? 'var(--brand)' : '#9bb8a0'} />
      {dot.name && <text x={x + 8} y={y + 5} className={styles.villageName}>{dot.name}</text>}
    </>
  );
}

function Map({ area, shop }) {
  return (
    <svg className={styles.map} viewBox="0 0 620 470" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <Ring km={10} colour="var(--brand)" fill="#f5f2eb" />
      <Ring km={5} colour="var(--tight)" fill="#fef3c7" />
      {area.dots.map((dot, index) => <Village key={index} dot={dot} />)}
      <g transform={`translate(${CENTRE.x - 27} ${CENTRE.y + 12}) scale(.26)`} dangerouslySetInnerHTML={{ __html: plainShop(shop) }} />
      <text x={CENTRE.x} y={CENTRE.y + 33} textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--deep)">{area.name}</text>
    </svg>
  );
}

function Fact({ name, value, quality, note }) {
  return (
    <li>
      <span>{name}</span>
      <b>{value}</b>
      <small className={styles[quality]}>{note}</small>
    </li>
  );
}

export default function AreaMap({ areas }) {
  const { t } = useLanguage('screens');
  const [chosen, setChosen] = useState(0);
  const area = areas[chosen];
  return (
    <section className={styles.band} id="area">
      <div className={`${styles.wrap} ${styles.two}`}>
        <Map area={area} shop={chosen} />
        <div>
          <h2>{t('area_title')}</h2>
          <p className={styles.lead}>{t('area_intro')}</p>
          <div className={styles.pills}>
            {areas.map(({ name }, index) => (
              <button key={name} aria-pressed={index === chosen} onClick={() => setChosen(index)}>{name}</button>
            ))}
          </div>
          <ul className={styles.facts}>
            <Fact name={t('villages_within', { km: 5 })} value={area.within5} quality="measured" note={t('measured_map')} />
            <Fact name={t('villages_within', { km: 10 })} value={area.within10} quality="measured" note={t('measured_map')} />
            <Fact name={t('similar_shops')} value={t('you_tell_us')} quality="you" note={t('you_know_best')} />
            <Fact name={t('people_nearby')} value={t('not_available')} quality="missing" note={t('missing_note')} />
          </ul>
          <p className={styles.note}>{t('never_invent')}</p>
        </div>
      </div>
    </section>
  );
}
