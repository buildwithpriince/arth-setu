'use client';

import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import StatusLabel from '../StatusLabel';
import { readNumber } from './answers';
import styles from './Questions.module.css';

const QUICK_SAVINGS = [12000, 50000, 100000, 200000];
const LONGEST_NUMBER = 9;

// The amount is repeated with commas, because 100000 and 1000000 look alike.
function NumberField({ label, value, onChange, isMoney = true }) {
  return (
    <label className={styles.field}>
      {label}
      <span className={styles.number}>
        <input
          className={styles.box} inputMode="numeric" autoComplete="off" maxLength={LONGEST_NUMBER}
          value={value ?? ''} onChange={(event) => onChange(readNumber(event.target.value))}
        />
        {isMoney && value !== undefined && <output>{formatRupees(value)}</output>}
      </span>
    </label>
  );
}

export function SavingsStep({ answers, change, plan }) {
  const { t } = useLanguage('screens');
  return (
    <>
      <h1>{t('ask_savings')}</h1>
      <p className={styles.more}>{t('ask_savings_more')}</p>
      <NumberField label={t('your_savings')} value={answers.margin} onChange={(margin) => change({ margin })} />
      <div className={styles.choice}>
        {QUICK_SAVINGS.map((margin) => (
          <button key={margin} type="button" aria-pressed={answers.margin === margin} onClick={() => change({ margin })}>
            {formatRupees(margin)}
          </button>
        ))}
      </div>
      <p className={styles.live} aria-live="polite">{plan && t('could_ask', { amount: formatRupees(plan.loan_amount) })}</p>
    </>
  );
}

export function ShopsStep({ answers, change }) {
  const { t } = useLanguage('screens');
  const { shops_user_count: count } = answers;
  return (
    <>
      <h1>{t('ask_shops')}</h1>
      <p className={styles.more}>{t('ask_shops_more')}</p>
      <NumberField
        label={t('shops_you_know')} isMoney={false} value={count ?? undefined}
        onChange={(number) => change({ shops_user_count: number })}
      />
      <div className={styles.choice}>
        <button type="button" aria-pressed={count === null} onClick={() => change({ shops_user_count: null })}>
          {t('dont_know')}
        </button>
      </div>
      <p className={styles.live} aria-live="polite">{count === null && t('dont_know_more')}</p>
    </>
  );
}

const SALES_FIELDS = { profit_per_100: 'ask_profit', monthly_fixed_cost: 'ask_costs', expected_monthly_sales: 'ask_month_sales' };

export function SalesStep({ answers, change, plan }) {
  const { t } = useLanguage('screens');
  return (
    <>
      <h1>{t('ask_sales')}</h1>
      <p className={styles.more}>{t('ask_sales_more')}</p>
      {Object.entries(SALES_FIELDS).map(([name, key]) => (
        <NumberField key={name} label={t(key)} value={answers[name]} onChange={(number) => change({ [name]: number })} />
      ))}
      <div className={styles.live} aria-live="polite">
        {plan?.sales_target && t('sell_to_repay', { amount: formatRupees(plan.sales_target.minimum_daily_sales) })}
        {plan?.affordability && <StatusLabel status={plan.affordability.status} />}
      </div>
    </>
  );
}
