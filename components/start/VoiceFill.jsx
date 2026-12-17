'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import { chooseBusiness, firstProblem } from './answers';

const SPEECH_LANGS = { en: 'en-IN', hi: 'hi-IN', gu: 'gu-IN' };

// Only a full name that one village has. Many villages share a name, and a guess could pick the wrong one.
function matchVillage(villages, query) {
  const wanted = query?.trim().toLowerCase();
  const found = villages.filter(({ name }) => name.toLowerCase() === wanted);
  return found.length === 1 ? found[0] : null;
}

export default function VoiceFill({ villages, answers, change }) {
  const router = useRouter();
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
    // Keep mic open across natural pauses until the user taps Stop or pauses 8s after speaking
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
      }, 8000);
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
          const matchedVillage = matchVillage(villages, data.village_query);
          if (matchedVillage) {
            updates.village = matchedVillage;
            filledParts.push(matchedVillage.name);
          }
          if (data.category) {
            const next = chooseBusiness(answers, data.category);
            updates.category = next.category;
            updates.activity = data.activity ?? next.activity;
            filledParts.push(data.business_name || screenText(`shop_${data.category}`));
          }
          if (data.business_name) updates.business_name = data.business_name;
          if (data.margin) {
            updates.margin = data.margin;
            filledParts.push(formatRupees(data.margin));
          }
          if (data.shops_user_count != null) {
            updates.shops_user_count = data.shops_user_count;
            filledParts.push(`${data.shops_user_count} shops`);
          }
          if (Object.keys(updates).length > 0) change(updates);

          const merged = { ...answers, ...updates };
          const missing = firstProblem(merged);
          setSummary(filledParts.join(' · '));
          if (Object.keys(updates).length === 0) {
            setStatus('nothing');
          } else if (!missing) {
            setStatus('redirecting');
            setTimeout(() => router.push('/report'), 1200);
          } else {
            setStatus(updates.village ? 'done' : 'no_village');
            document.getElementById(missing)?.scrollIntoView({ behavior: 'smooth' });
          }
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
            disabled={status === 'filling' || status === 'redirecting'}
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
      {status === 'redirecting' && (
        <p style={{ margin: '8px 0 0', color: '#14532d', fontWeight: 600 }}>
          {summary ? `${summary} — ` : ''}{t('voice_go_report')}
        </p>
      )}
    </section>
  );
}