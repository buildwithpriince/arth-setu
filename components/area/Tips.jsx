'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
// Straight from this file: lib/advice/index.js also holds the AI code, which is for the server only.
import { getReadyMadeAdvice } from '@/lib/advice/ready-made.js';
import { formatForSpeech } from '@/lib/advice/speech.js';
import { useLanguage } from '../language/useLanguage';
import { chooseSpeech } from '../language/voice';
import styles from './Area.module.css';
import { tipLists } from './tip-lists';

const HAS_TIPS = ['dairy', 'retail', 'textiles', 'mill', 'repair', 'other'];

// Never an English voice for Gujarati text: that is what sounded English before.
function speechFor(language, text) {
  const voices = globalThis.window?.speechSynthesis?.getVoices() ?? [];
  return chooseSpeech(voices, language, text);
}

function subscribeToVoices(notify) {
  const speech = globalThis.window?.speechSynthesis;
  speech?.addEventListener('voiceschanged', notify);
  return () => speech?.removeEventListener('voiceschanged', notify);
}

export default function Tips({ category, answers }) {
  const { t } = useLanguage('screens');
  const { language, t: adviceText } = useLanguage('advice');
  const hasTips = HAS_TIPS.includes(category);
  const [reportState, setReportState] = useState({ payload: null, data: null });
  const [speaking, setSpeaking] = useState(false);
  // Voices load late in some browsers, so the button appears once one fits.
  const hasVoice = useSyncExternalStore(subscribeToVoices, () => Boolean(speechFor(language)), () => false);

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

    const run = async () => {
      try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          if (active) setReportState({ payload, data: JSON.parse(cached) });
          return;
        }
      } catch {
        // Ignore storage errors in private mode
      }

      try {
        const res = await fetch('/api/report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
        });
        const data = res.ok ? await res.json() : null;
        if (active && data?.advice) {
          setReportState({ payload, data });
          try {
            sessionStorage.setItem(cacheKey, JSON.stringify(data));
          } catch {
            // Ignore storage quota errors
          }
        } else if (active) {
          setReportState({ payload, data: null });
        }
      } catch {
        if (active) setReportState({ payload, data: null });
      }
    };

    run();
    return () => {
      active = false;
    };
  }, [payload]);

  const isCurrent = Boolean(payload && reportState.payload === payload);
  const liveReport = isCurrent ? reportState.data : null;
  const loadingAi = Boolean(payload && !isCurrent);

  const activeAdvice = liveReport?.advice || (hasTips ? getReadyMadeAdvice(category, language) : null);
  const lists = activeAdvice ? tipLists(activeAdvice) : {};
  const sourceLabel = loadingAi
    ? t('tips_loading')
    : liveReport?.meta?.source === 'ai'
      ? adviceText('source_gemini')
      : adviceText('source_ready_made');

  // Stops the voice when the user leaves the page or the advice changes.
  useEffect(() => () => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }, [payload]);

  const toggleSpeak = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis || !activeAdvice) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const rawText = [
      activeAdvice.headline,
      activeAdvice.money,
      ...Object.values(lists).flat(),
    ].filter(Boolean).join('. ');
    const choice = speechFor(language, formatForSpeech(rawText, language));
    if (!choice) return;
    const utterance = new SpeechSynthesisUtterance(choice.text);
    utterance.voice = choice.voice;
    utterance.lang = choice.voice.lang;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <section className={styles.card}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <h2>{adviceText('section_title')}</h2>
        {hasTips && activeAdvice && hasVoice && (
          <button
            type="button"
            onClick={toggleSpeak}
            style={{ padding: '6px 12px', borderRadius: '999px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}
          >
            {speaking ? adviceText('stop_listening') : adviceText('listen_advice')}
          </button>
        )}
      </div>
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
