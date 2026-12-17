'use client';

import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import NumberField from './NumberField';
import styles from './Questions.module.css';

const QUICK_SAVINGS = [14000, 50000, 100000, 250000];
// The slider covers most people. A larger or smaller amount can still be typed.
const SLIDER = { min: 5000, max: 600000, step: 1000 };

export default function SavingsStep({ answers, change }) {
  const { t } = useLanguage('screens');
  const { margin } = answers;
  return (
    <>
      <h2>{t('ask_savings')}</h2>
      <p className={styles.more}>{t('ask_savings_more')}</p>
      <NumberField label={t('your_savings')} value={margin} onChange={(amount) => change({ margin: amount })} />
      <input
        {...SLIDER} type="range" className={styles.slider} value={margin ?? SLIDER.min}
        aria-label={t('your_savings')} aria-valuetext={formatRupees(margin ?? SLIDER.min)}
        onChange={(event) => change({ margin: Number(event.target.value) })}
      />
      <div className={styles.choice}>
        {QUICK_SAVINGS.map((amount) => (
          <button key={amount} type="button" aria-pressed={margin === amount} onClick={() => change({ margin: amount })}>
            {formatRupees(amount)}
          </button>
        ))}
      </div>
    </>
  );
}
