'use client';

// Straight from this file: lib/advice/index.js also holds the AI code, which is for the server only.
import { getReadyMadeAdvice } from '@/lib/advice/ready-made.js';
import { useLanguage } from '../language/useLanguage';
import styles from './Area.module.css';
import { tipLists } from './tip-lists';

// Only these have ready-made tips. For any other business the function would give dairy tips.
const HAS_TIPS = ['dairy', 'retail', 'textiles'];

export default function Tips({ category }) {
  const { t } = useLanguage('screens');
  const { language, t: adviceText } = useLanguage('advice');
  const hasTips = HAS_TIPS.includes(category);
  const lists = hasTips ? tipLists(getReadyMadeAdvice(category, language)) : {};
  return (
    <section className={styles.card}>
      <h2>{adviceText('section_title')}</h2>
      <p className={styles.note}>{t(hasTips ? 'tips_note' : 'not_available')}</p>
      {hasTips && (
        <div className={styles.tips}>
          {Object.entries(lists).map(([heading, tips]) => (
            <div key={heading}>
              <h3>{adviceText(heading)}</h3>
              <ul>{tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
