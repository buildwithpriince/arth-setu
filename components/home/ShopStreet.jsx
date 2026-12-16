'use client';

import { useState } from 'react';
import { street } from '../art/drawings';
import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import StatusLabel from '../StatusLabel';
import styles from './ShopStreet.module.css';

const STREET = { __html: street() };
// The kite is the loan: a bigger kite is harder to hold.
const KITE_SIZE = { comfortable: 0.85, tight: 1.15, not_affordable: 1.7 };
const KITES = [
  { x: 185, roofX: 121, roofY: 132 },
  { x: 288, roofX: 360, roofY: 124 },
  { x: 487, roofX: 599, roofY: 96 },
];
const KITE_Y = 56;

function Kite({ shop, status }) {
  const { x, roofX, roofY } = KITES[shop];
  const size = KITE_SIZE[status];
  return (
    <>
      <path
        d={`M${x} ${KITE_Y + 20 * size}Q${(x + roofX) / 2} ${roofY} ${roofX} ${roofY}`}
        fill="none" stroke="var(--ink)" strokeWidth="1.6"
      />
      <g className={styles.kite} style={{ transform: `translate(${x}px, ${KITE_Y}px) scale(${size})` }}>
        <path d="M0 -30L24 0L0 30L-24 0Z" fill="var(--sun)" />
        <path d="M0 -30L24 0H-24ZM0 28l-8 13h16Z" fill="#d4572f" />
        <path d="M0 -30V30M-24 0Q0 -20 24 0" fill="none" stroke="var(--ink)" strokeWidth="2" />
        <text y="18" textAnchor="middle" fontSize="17" fontWeight="700">₹</text>
      </g>
    </>
  );
}

export default function ShopStreet({ examples }) {
  const { t } = useLanguage('screens');
  const [shop, setShop] = useState(0);
  const { name, savings, status, loan, mustSell, expects } = examples[shop];
  const numbers = { loan_to_ask: loan, sell_each_day: mustSell, expect_each_day: expects };
  const pickShop = (event) => {
    const drawing = event.target.closest('[data-shop]');
    if (drawing) setShop(Number(drawing.dataset.shop));
  };

  return (
    <div className={styles.box}>
      {/* The buttons below do the same, so the picture is hidden from screen readers. */}
      <svg className={styles.picture} viewBox="0 0 720 416" aria-hidden="true" onClick={pickShop}>
        <g dangerouslySetInnerHTML={STREET} />
        <Kite shop={shop} status={status} />
      </svg>
      <div className={styles.tabs} role="group" aria-label={t('choose_shop')}>
        {examples.map(({ id, category }, index) => (
          <button key={id} aria-pressed={index === shop} onClick={() => setShop(index)}>
            {t(`shop_${category}`)}
          </button>
        ))}
      </div>
      <div className={styles.answer}>
        <div className={styles.top}>
          <b>{t('has_saved', { name, amount: formatRupees(savings) })}</b>
          <StatusLabel status={status} />
        </div>
        <dl className={styles.numbers}>
          {Object.entries(numbers).map(([key, amount]) => (
            <div key={key}>
              <dt>{t(key)}</dt>
              <dd>{formatRupees(amount)}</dd>
            </div>
          ))}
        </dl>
        <p className={styles.note}>{t('example_note')} {t('estimate_note')}</p>
      </div>
    </div>
  );
}
