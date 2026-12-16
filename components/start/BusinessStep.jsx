'use client';

import { plainShop } from '../art/drawings';
import { useLanguage } from '../language/useLanguage';
import { chooseBusiness } from './answers';
import styles from './Questions.module.css';

// In the same order as the drawings.
const BUSINESSES = ['dairy', 'retail', 'textiles'];
const ACTIVITIES = { make: 'make_yes', sell: 'make_no' };

export default function BusinessStep({ answers, change }) {
  const { t } = useLanguage('screens');
  return (
    <>
      <h1>{t('ask_business')}</h1>
      <p className={styles.more}>{t('ask_business_more')}</p>
      <div className={styles.businesses}>
        {BUSINESSES.map((category, index) => (
          <button
            key={category}
            type="button"
            aria-pressed={answers.category === category}
            onClick={() => change(chooseBusiness(answers, category))}
          >
            <svg viewBox="-12 -282 230 290" aria-hidden="true" dangerouslySetInnerHTML={{ __html: plainShop(index) }} />
            {t(`shop_${category}`)}
          </button>
        ))}
      </div>
      {answers.category === 'textiles' && (
        <fieldset className={styles.choice}>
          <legend>{t('ask_make')}</legend>
          {Object.entries(ACTIVITIES).map(([activity, key]) => (
            <button key={activity} type="button" aria-pressed={answers.activity === activity} onClick={() => change({ activity })}>
              {t(key)}
            </button>
          ))}
        </fieldset>
      )}
    </>
  );
}
