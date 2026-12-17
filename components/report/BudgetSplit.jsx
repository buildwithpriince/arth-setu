'use client';

import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import styles from './Report.module.css';

export default function BudgetSplit({ plan }) {
  const { t } = useLanguage('screens');
  const { working_capital: stock, equipment_and_setup: setup } = plan.budget_split;
  const parts = [
    { label: 'budget_stock', amount: stock, colour: 'var(--stock)' },
    { label: 'budget_setup', amount: setup, colour: 'var(--setup)' },
  ];
  return (
    <section className={styles.card}>
      <h2>{t('budget_title', { amount: formatRupees(plan.project_cost) })}</h2>
      <p className={styles.note}>{t('budget_note')}</p>
      <div className={styles.split} aria-hidden="true">
        {parts.map(({ label, amount, colour }) => amount > 0 && <i key={label} style={{ flexGrow: amount, background: colour }} />)}
      </div>
      <dl className={styles.parts}>
        {parts.map(({ label, amount, colour }) => (
          <div key={label}><dt><i style={{ background: colour }} />{t(label)}</dt><dd>{formatRupees(amount)}</dd></div>
        ))}
      </dl>
      {plan.warnings.includes('WORKING_CAPITAL_EXCEEDS_PROJECT') && <p className={styles.problem}>{t('budget_too_small')}</p>}
    </section>
  );
}
