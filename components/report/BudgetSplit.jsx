'use client';

import { exampleSplit } from '@/lib/finance/budget-examples.js';
import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import styles from './Report.module.css';

// The words change with the business: a dairy buys cows, a tailor buys machines.
function Split({ category, split }) {
  const { t } = useLanguage('screens');
  const total = split.working_capital + split.equipment_and_setup;
  const setupShare = Math.round((split.equipment_and_setup / total) * 100);
  const parts = [
    { label: `setup_${category}`, amount: split.equipment_and_setup, share: setupShare, colour: 'var(--setup)' },
    // Subtracting keeps the two shares at 100 after rounding.
    { label: `running_${category}`, amount: split.working_capital, share: 100 - setupShare, colour: 'var(--stock)' },
  ];
  return (
    <>
      <div className={styles.split} aria-hidden="true">
        {parts.map(({ label, amount, colour }) => amount > 0 && <i key={label} style={{ flexGrow: amount, background: colour }} />)}
      </div>
      <dl className={styles.parts}>
        {parts.map(({ label, amount, share, colour }) => (
          <div key={label}>
            <dt><i style={{ background: colour }} />{t(label)}</dt>
            <dd>{formatRupees(amount)} ({share}%)</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function OfficialExample({ category, split }) {
  const { t } = useLanguage('screens');
  return (
    <div>
      <h3>{t(`budget_${split.kind}`)}</h3>
      <Split category={category} split={split} />
      <p className={styles.note}>
        {t(`budget_${split.kind}_note`, { name: split.name })}{' '}
        <a href={split.link} target="_blank" rel="noreferrer">{t('budget_source', { name: split.name })}</a>
      </p>
    </div>
  );
}

function OwnNumbers({ category, plan }) {
  const { t } = useLanguage('screens');
  const isTooSmall = plan.warnings.includes('WORKING_CAPITAL_EXCEEDS_PROJECT');
  return (
    <div>
      <h3>{t('budget_own')}</h3>
      {!plan.budget_split && <p className={styles.note}>{t('budget_add_sales')}</p>}
      {/* Too much running money would draw a bar longer than the whole project. */}
      {plan.budget_split && !isTooSmall && <Split category={category} split={plan.budget_split} />}
      {isTooSmall && <p className={styles.problem}>{t('budget_too_small')}</p>}
      {plan.budget_split && <p className={styles.note}>{t('budget_note')}</p>}
    </div>
  );
}

export default function BudgetSplit({ category, plan }) {
  const { t } = useLanguage('screens');
  const example = exampleSplit(category, plan.project_cost);
  return (
    <section className={styles.card}>
      <h2>{t('budget_title', { amount: formatRupees(plan.project_cost) })}</h2>
      <div className={example ? styles.two : undefined}>
        {example && <OfficialExample category={category} split={example} />}
        <OwnNumbers category={category} plan={plan} />
      </div>
    </section>
  );
}
