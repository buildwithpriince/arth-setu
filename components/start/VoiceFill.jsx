'use client';

import { useRef, useState } from 'react';
import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import { ASKS_ACTIVITY, chooseBusiness } from './answers';
import { findSpokenVillage } from './spokenVillage';

// Village speakers may pause to think, so the mic waits this long before it stops.
const SILENCE_MS = 8000;
const SPEECH_LANGS = { en: 'en-IN', hi: 'hi-IN', gu: 'gu-IN' };

export default function VoiceFill({ villages, answers, change, showVillage }) {
  const { language, t } = useLanguage('advice');
  const { t: screenText } = useLanguage('screens');
  const [status, setStatus] = useState('idle');
  const [transcript, setTranscript] = useState('');
  const [summary, setSummary] = useState('');
  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);

  const stopListening = () => {
    clearTimeout(silenceTimerRef.current);
    recognitionRef.current?.stop();
  };

  const startListening = () => {
    const SpeechApi = typeof window !== 'undefined'
      ? (window.SpeechRecognition || window.webkitSpeechRecognition)
      : null;

    if (!SpeechApi) {
      setStatus('unsupported');
      return;
    }

    const recognition = new SpeechApi();
    recognitionRef.current = recognition;
    recognition.lang = SPEECH_LANGS[language] || 'en-IN';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    setStatus('listening');
    setTranscript('');
    setSummary('');

    let finalText = '';
    recognition.onresult = (event) => {
      const text = Array.from(event.results).map((r) => r[0].transcript).join(' ');
      finalText = text;
      setTranscript(text);
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = setTimeout(() => {
        recognition.stop();
      }, SILENCE_MS);
    };

    recognition.onerror = () => {
      clearTimeout(silenceTimerRef.current);
      setStatus('idle');
    };

    recognition.onend = async () => {
      clearTimeout(silenceTimerRef.current);
      const spoken = finalText.trim();
      if (!spoken) {
        setStatus('idle');
        return;
      }

      setStatus('filling');
      try {
        const res = await fetch('/api/voice/extract', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ transcript: spoken, language }),
        });
        const data = res.ok ? await res.json() : null;
        if (data) {
          const updates = {};
          const filledParts = [];
          if (data.village_query) {
            const village = await findSpokenVillage(villages, data.village_query);
            // undefined also clears an older village, so the report is never about the wrong one.
            updates.village = village ?? undefined;
            if (village) filledParts.push(village.name);
            // When we are not sure, the spoken name goes in the search box, and the user picks from the list.
            showVillage(village ? '' : data.village_query);
          }
          if (data.category) {
            const next = chooseBusiness(answers, data.category);
            updates.category = next.category;
            updates.activity = (ASKS_ACTIVITY.includes(data.category) && data.activity) || next.activity;
            filledParts.push(data.business_name || screenText(`shop_${data.category}`));
          }
          if (data.business_name) updates.business_name = data.business_name;
          if (data.margin) {
            updates.margin = data.margin;
            filledParts.push(formatRupees(data.margin));
          }
          if (data.shops_user_count != null) {
            updates.shops_user_count = data.shops_user_count;
            filledParts.push(`${t('voice_shops')}: ${data.shops_user_count}`);
          }
          if (Object.keys(updates).length > 0) change(updates);

          setSummary(filledParts.join(' · '));
          // The user checks the answers and taps Next. Speech is often heard wrongly, so we never go on alone.
          if (Object.keys(updates).length === 0) setStatus('nothing');
          else setStatus({ ...answers, ...updates }.village ? 'done' : 'no_village');
        } else {
          setStatus('nothing');
        }
      } catch (error) {
        console.warn('The voice answer could not be read.', error);
        setStatus('nothing');
      }
    };

    recognition.start();
  };

  return (
    <section
      style={{
        border: '1px solid #d7e3d8',
        borderRadius: '12px',
        padding: '14px 16px',
        marginBottom: '16px',
        background: '#f6faf6',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <div>
          <strong>{t('voice_title')}</strong>
          <p style={{ margin: '4px 0 0', fontSize: '0.92rem' }}>{t('voice_hint')}</p>
        </div>
        {status === 'listening' ? (
          <button
            type="button"
            onClick={stopListening}
            style={{
              padding: '10px 16px',
              borderRadius: '999px',
              border: 'none',
              background: '#b45309',
              color: '#fff',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {t('voice_listening')} — {t('stop_listening')}
          </button>
        ) : (
          <button
            type="button"
            onClick={startListening}
            disabled={status === 'filling'}
            style={{
              padding: '10px 16px',
              borderRadius: '999px',
              border: 'none',
              background: '#14532d',
              color: '#fff',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {status === 'filling' ? t('voice_filling') : t('voice_start')}
          </button>
        )}
      </div>
      <ul style={{ margin: '10px 0 0', paddingLeft: '18px', fontSize: '0.88rem', lineHeight: 1.5 }}>
        <li>{t('voice_point_1')}</li>
        <li>{t('voice_point_2')}</li>
        <li>{t('voice_point_3')}</li>
        <li>{t('voice_point_4')}</li>
      </ul>
      {transcript && <p style={{ margin: '8px 0 0', fontSize: '0.9rem' }}>“{transcript}”</p>}
      {status === 'unsupported' && <p style={{ margin: '8px 0 0', color: '#92400e' }}>{t('voice_unsupported')}</p>}
      {status === 'nothing' && <p role="alert" style={{ margin: '8px 0 0', color: '#92400e' }}>{t('voice_nothing')}</p>}
      {(status === 'done' || status === 'no_village') && (
        <p style={{ margin: '8px 0 0', color: '#14532d' }}>
          {t('voice_done')}{summary ? ` (${summary})` : ''}
          {status === 'no_village' && ` ${t('voice_pick_village')}`}
        </p>
      )}
    </section>
  );
}
