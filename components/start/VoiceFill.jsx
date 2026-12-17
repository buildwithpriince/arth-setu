'use client';

import { useRef, useState } from 'react';
import { formatRupees } from '../formatRupees';
import { useLanguage } from '../language/useLanguage';
import { ASKS_ACTIVITY, chooseBusiness } from './answers';
import { listen } from './speech';
import { findSpokenVillage } from './spokenVillage';
import styles from './VoiceFill.module.css';

const SPEECH_LANGS = { en: 'en-IN', hi: 'hi-IN', gu: 'gu-IN' };
// The longest sentence that /api/voice/extract accepts.
const MAX_LETTERS = 500;
const POINTS = ['voice_point_1', 'voice_point_2', 'voice_point_3', 'voice_point_4'];
// What the user reads when something went wrong. Every problem has a message, so the button never looks broken.
const PROBLEM_TEXT = {
  unsupported: 'voice_unsupported', blocked: 'voice_blocked', failed: 'voice_failed', silent: 'voice_silent', nothing: 'voice_nothing',
};

async function readSentence(sentence, language) {
  const response = await fetch('/api/voice/extract', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript: sentence.slice(0, MAX_LETTERS), language }),
  });
  if (!response.ok) throw new Error(`Voice answer ${response.status}`);
  return response.json();
}

// Only the answers that were said. The others stay as they are.
function answersFrom(said, village, answers) {
  const updates = {};
  // undefined also clears an older village, so the report is never about the wrong one.
  if (said.village_query) updates.village = village ?? undefined;
  if (said.category) {
    const { category, activity } = chooseBusiness(answers, said.category);
    updates.category = category;
    updates.activity = (ASKS_ACTIVITY.includes(category) && said.activity) || activity;
  }
  if (said.business_name) updates.business_name = said.business_name;
  if (said.margin) updates.margin = said.margin;
  if (said.shops_user_count != null) updates.shops_user_count = said.shops_user_count;
  return updates;
}

// For phones that cannot listen. The mic on the phone's own keyboard works here too.
function WriteInstead({ onFill, isBusy }) {
  const { t } = useLanguage('advice');
  const [text, setText] = useState('');
  return (
    <div className={styles.write}>
      <label>
        {t('voice_write')}
        <textarea rows={2} maxLength={MAX_LETTERS} value={text} onChange={(event) => setText(event.target.value)} />
      </label>
      <button type="button" disabled={isBusy || text.trim() === ''} onClick={() => onFill(text.trim())}>{t('voice_fill')}</button>
    </div>
  );
}

export default function VoiceFill({ villages, answers, change, showVillage }) {
  const { language, t } = useLanguage('advice');
  const { t: screenText } = useLanguage('screens');
  const [status, setStatus] = useState('idle');
  const [transcript, setTranscript] = useState('');
  const [summary, setSummary] = useState('');
  const [canWrite, setCanWrite] = useState(false);
  const stopRef = useRef(null);

  const showProblem = (problem) => {
    setStatus(problem);
    setCanWrite(true);
  };

  const summaryOf = (updates) => [
    updates.village?.name,
    updates.category && (updates.business_name || screenText(`shop_${updates.category}`)),
    updates.margin && formatRupees(updates.margin),
    updates.shops_user_count != null && `${t('voice_shops')}: ${updates.shops_user_count}`,
  ].filter(Boolean).join(' · ');

  const fill = async (sentence) => {
    setStatus('filling');
    try {
      const said = await readSentence(sentence, language);
      const village = said.village_query ? await findSpokenVillage(villages, said.village_query) : null;
      const updates = answersFrom(said, village, answers);
      if (Object.keys(updates).length === 0) return showProblem('nothing');
      change(updates);
      // When we are not sure, the spoken name goes in the search box, and the user picks from the list.
      if (said.village_query) showVillage(village ? '' : said.village_query);
      setSummary(summaryOf(updates));
      // The user checks the answers and taps Next. Speech is often heard wrongly, so we never go on alone.
      return setStatus({ ...answers, ...updates }.village ? 'done' : 'no_village');
    } catch (error) {
      console.warn('The voice answer could not be read.', error);
      return showProblem('nothing');
    }
  };

  const start = () => {
    setTranscript('');
    setStatus('listening');
    try {
      stopRef.current = listen(SPEECH_LANGS[language], {
        onText: setTranscript,
        onDone: ({ text, problem }) => (problem ? showProblem(problem) : fill(text)),
      });
      if (!stopRef.current) showProblem('unsupported');
    } catch (error) {
      console.warn('The mic could not start.', error);
      showProblem('failed');
    }
  };

  const isListening = status === 'listening';
  const isFilled = status === 'done' || status === 'no_village';
  return (
    <section className={styles.box}>
      <div className={styles.top}>
        <div>
          <strong>{t('voice_title')}</strong>
          <p>{t('voice_hint')}</p>
        </div>
        {isListening && (
          <button type="button" className={styles.stop} onClick={() => stopRef.current?.()}>{t('voice_listening')} — {t('stop_listening')}</button>
        )}
        {!isListening && (
          <button type="button" disabled={status === 'filling'} onClick={start}>{t(status === 'filling' ? 'voice_filling' : 'voice_start')}</button>
        )}
      </div>
      <ul>{POINTS.map((key) => <li key={key}>{t(key)}</li>)}</ul>
      {transcript && <p>“{transcript}”</p>}
      {PROBLEM_TEXT[status] && <p className={styles.problem} role="alert">{t(PROBLEM_TEXT[status])}</p>}
      {isFilled && (
        <p className={styles.done} role="status">
          {t('voice_done')}{summary && ` (${summary})`}{status === 'no_village' && ` ${t('voice_pick_village')}`}
        </p>
      )}
      {canWrite && <WriteInstead onFill={fill} isBusy={status === 'filling' || isListening} />}
    </section>
  );
}
