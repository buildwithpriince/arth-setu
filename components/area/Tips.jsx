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
  const [loadingAi, setLoadingAi] = useState(false);

  const hasSalesPair = answers?.profit_per_100 != null && answers?.monthly_fixed_cost != null;
  const payload = hasTips && answers?.village?.code && answers?.margin
    ? JSON.stringify({
        language,
        village_code: String(answers.village.code),
        village_name: answers.village.name ?? null,
        block_name: answers.village.block ?? null,
        category,
        business_name: answers.business_name || answers.other_name || null,
        activity: answers.activity ?? null,
        radius_km: 10,
        shops_user_count: answers.shops_user_count ?? null,
        margin: Number(answers.margin),
        profit_per_100: hasSalesPair ? Number(answers.profit_per_100) : null,
        monthly_fixed_cost: hasSalesPair ? Number(answers.monthly_fixed_cost) : null,
        expected_monthly_sales: answers.expected_monthly_sales != null ? Number(answers.expected_monthly_sales) : null,
        interest_only_mode: answers.interest_only_mode ?? 'pay',
      })
    : null;

  useEffect(() => {
    if (!payload) return undefined;
    let active = true;
    const cacheKey = `arthsetu:advice:${payload}`;

    try {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        setLiveReport(JSON.parse(cached));
        setLoadingAi(false);
        return undefined;
      }
    } catch {
      // Ignore storage errors in private mode
    }

    setLiveReport(null);
    setLoadingAi(true);

    fetch('/api/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.advice) {
          setLiveReport(data);
          try {
            sessionStorage.setItem(cacheKey, JSON.stringify(data));
          } catch {
            // Ignore storage quota errors
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingAi(false);
      });

    return () => {
      active = false;
    };
  }, [payload]);

  const activeAdvice = liveReport?.advice || (hasTips ? getReadyMadeAdvice(category, language) : null);
  const lists = activeAdvice ? tipLists(activeAdvice) : {};
  const sourceLabel = loadingAi
    ? adviceText('sending') || 'Getting AI advice…'
    : liveReport?.meta?.source === 'ai'
      ? adviceText('source_gemini')
      : adviceText('source_ready_made');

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
