'use client';

import Icon from '../art/Icon';
import { useLanguage } from '../language/useLanguage';
import { chooseBusiness } from './answers';
import NumberField from './NumberField';
import styles from './Questions.module.css';

const BUSINESS_ICONS = { dairy: 'milk', retail: 'shop', textiles: 'shirt' };
const ACTIVITIES = { make: 'make_yes', sell: 'make_no' };

function MakeOrSell({ answers, change }) {
  const { t } = useLanguage('screens');
  return (
    <fieldset className={styles.choice}>
      <legend>{t('ask_make')}</legend>
      {Object.entries(ACTIVITIES).map(([activity, key]) => (
        <button key={activity} type="button" aria-pressed={answers.activity === activity} onClick={() => change({ activity })}>
          {t(key)}
        </button>
      ))}
    </fieldset>
  );
}

export default function BusinessStep({ answers, change }) {
  const { t } = useLanguage('screens');
  return (
    <>
      <h2>{t('ask_business')}</h2>
      <p className={styles.more}>{t('ask_business_more')}</p>
      <div className={styles.businesses}>
        {Object.entries(BUSINESS_ICONS).map(([category, icon]) => (
          <button
            key={category} type="button" aria-pressed={answers.category === category}
            onClick={() => change(chooseBusiness(answers, category))}
          >
            <span><Icon name={icon} size={28} /></span>
            {t(`shop_${category}`)}
          </button>
        ))}
      </div>
      {answers.category === 'textiles' && <MakeOrSell answers={answers} change={change} />}
      <details className={styles.details}>
        <summary>{t('optional_details')}</summary>
        <p className={styles.more}>{t('ask_shops_more')}</p>
        {/* Empty means "I don't know", which is null and never 0. */}
        <NumberField
          label={t('shops_you_know')} isMoney={false} value={answers.shops_user_count ?? undefined}
          onChange={(number) => change({ shops_user_count: number ?? null })}
        />
      </details>
    </>
  );
}
