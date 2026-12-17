'use client';

// Straight from these files: lib/advice/index.js also holds the AI code, which is for the server only.
import { fillBlanks } from '@/lib/advice/check.js';
import { buildFacts } from '@/lib/advice/facts.js';
import { getReadyMadeAdvice } from '@/lib/advice/ready-made.js';
import { useLanguage } from '../language/useLanguage';
import styles from './Area.module.css';

// Only these have ready-made tips. For any other business the function would give dairy tips.
const HAS_TIPS = ['dairy', 'retail', 'textiles'];
const PARTS = ['good_points', 'weak_points', 'chances', 'risks', 'next_steps'];

export default function Tips({ answers, plan }) {
  const { t } = useLanguage('screens');
  const { language, t: adviceText } = useLanguage('advice');
  const hasTips = HAS_TIPS.includes(answers.category);
  const tips = hasTips && getReadyMadeAdvice(answers.category, language);
  const facts = buildFacts({ location: { village: answers.village }, finance: plan });
  return (
    <section className={styles.card}>
      <h2>{adviceText('section_title')}</h2>
      <p className={styles.note}>{t(hasTips ? 'tips_note' : 'not_available')}</p>
      {hasTips && (
        <div className={styles.tips}>
          {PARTS.map((part) => (
            <div key={part}>
              <h3>{adviceText(part)}</h3>
              <ul>{tips[part].map((tip) => <li key={tip}>{fillBlanks(tip, facts)}</li>)}</ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
