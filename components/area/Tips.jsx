'use client';

import { useEffect, useState } from 'react';
// Straight from this file: lib/advice/index.js also holds the AI code, which is for the server only.
import { getReadyMadeAdvice } from '@/lib/advice/ready-made.js';
import { useLanguage } from '../language/useLanguage';
import styles from './Area.module.css';
import { tipLists } from './tip-lists';

const HAS_TIPS = ['dairy', 'retail', 'textiles', 'mill', 'repair', 'other'];

export default function Tips({ category, answers }) {
  const { t } = useLanguage('screens');
  const { language, t: adviceText } = useLanguage('advice');
  const hasTips = HAS_TIPS.includes(category);
  const [liveReport, setLiveReport] = useState(null);

  useEffect(() => {
    if (!hasTips || !answers?.village?.code || !answers?.margin) return undefined;
    let active = true;
    setLiveReport(null);

    fetch('/api/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language,
        village_code: answers.village.code,
        category,
        business_name: answers.business_name ?? answers.other_name ?? null,
        activity: answers.activity ?? null,
        radius_km: 10,
        shops_user_count: answers.shops_user_count ?? null,
        margin: answers.margin,
        profit_per_100: answers.profit_per_100 ?? null,
        monthly_fixed_cost: answers.monthly_fixed_cost ?? null,
        expected_monthly_sales: answers.expected_monthly_sales ?? null,
        interest_only_mode: answers.interest_only_mode ?? 'pay',
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.advice) {
          setLiveReport(data);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [
    hasTips,
    language,
    category,
    answers?.village?.code,
    answers?.activity,
    answers?.shops_user_count,
    answers?.margin,
    answers?.profit_per_100,
    answers?.monthly_fixed_cost,
    answers?.expected_monthly_sales,
    answers?.interest_only_mode,
  ]);

  const activeAdvice = liveReport?.advice || (hasTips ? getReadyMadeAdvice(category, language) : null);
  const lists = activeAdvice ? tipLists(activeAdvice) : {};
  const sourceLabel = liveReport?.meta?.source === 'ai' ? adviceText('source_gemini') : adviceText('source_ready_made');

  return (
    <section className={styles.card}>
      <h2>{adviceText('section_title')}</h2>
      <p className={styles.note}>
        {hasTips ? `${t('tips_note')} (${sourceLabel})` : t('not_available')}
      </p>
      {activeAdvice?.headline && <p><strong>{activeAdvice.headline}</strong></p>}
      {activeAdvice?.money && <p>{activeAdvice.money}</p>}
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
