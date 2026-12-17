'use client';

import { useState } from 'react';
import { useLanguage } from '../language/useLanguage';
import { chooseBusiness } from './answers';

const SPEECH_LANGS = { en: 'en-IN', hi: 'hi-IN', gu: 'gu-IN' };

function matchVillage(villages = [], query = '') {
  if (!query) return null;
  const q = query.trim().toLowerCase();
  return (
    villages.find((v) => v.name.toLowerCase() === q) ||
    villages.find((v) => v.name.toLowerCase().startsWith(q)) ||
    villages.find((v) => v.name.toLowerCase().includes(q)) ||
    null
  );
}

export default function VoiceFill({ villages, answers, change }) {
  const { language, t } = useLanguage('advice');
  const [status, setStatus] = useState('idle');
  const [transcript, setTranscript] = useState('');

  const startListening = () => {
    const SpeechApi = typeof window !== 'undefined'
      ? (window.SpeechRecognition || window.webkitSpeechRecognition)
      : null;

    if (!SpeechApi) {
      setStatus('unsupported');
      return;
    }

    const recognition = new SpeechApi();
    recognition.lang = SPEECH_LANGS[language] || 'en-IN';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    setStatus('listening');
    setTranscript('');

    let finalText = '';
    recognition.onresult = (event) => {
      const text = Array.from(event.results).map((r) => r[0].transcript).join(' ');
      finalText = text;
      setTranscript(text);
    };

    recognition.onerror = () => {
      setStatus('idle');
    };

    recognition.onend = async () => {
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
          const matchedVillage = matchVillage(villages, data.village_query);
          if (matchedVillage) updates.village = matchedVillage;
          if (data.category) {
            const next = chooseBusiness(answers, data.category);
            updates.category = next.category;
            updates.activity = next.activity;
          }
          if (data.business_name) updates.business_name = data.business_name;
          if (data.margin) updates.margin = data.margin;
          if (Object.keys(updates).length > 0) change(updates);
          setStatus('done');
        } else {
          setStatus('idle');
        }
      } catch {
        setStatus('idle');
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
        <button
          type="button"
          onClick={startListening}
          disabled={status === 'listening' || status === 'filling'}
          style={{
            padding: '10px 16px',
            borderRadius: '999px',
            border: 'none',
            background: status === 'listening' ? '#b45309' : '#14532d',
            color: '#fff',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {status === 'listening'
            ? t('voice_listening')
            : status === 'filling'
              ? t('voice_filling')
              : t('voice_start')}
        </button>
      </div>
      {transcript && <p style={{ margin: '8px 0 0', fontSize: '0.9rem' }}>“{transcript}”</p>}
      {status === 'unsupported' && <p style={{ margin: '8px 0 0', color: '#92400e' }}>{t('voice_unsupported')}</p>}
      {status === 'done' && <p style={{ margin: '8px 0 0', color: '#14532d' }}>{t('voice_done')}</p>}
    </section>
  );
}
