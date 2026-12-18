'use client';

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useLanguage } from '@/components/language/useLanguage';
import { formatRupees } from '@/components/formatRupees.js';
import { chooseSpeech } from '@/components/language/voice.js';
import { formatForSpeech } from '@/lib/advice/speech.js';
import { getReadyAnswer } from '@/lib/chat/ready-made.js';

// Most computers have no Gujarati voice, so a Hindi voice may read Gujarati (see voice.js).
function speechFor(language, text) {
  const voices = globalThis.window?.speechSynthesis?.getVoices() ?? [];
  return chooseSpeech(voices, language, text);
}

function subscribeToVoices(notify) {
  const speech = globalThis.window?.speechSynthesis;
  speech?.addEventListener('voiceschanged', notify);
  return () => speech?.removeEventListener('voiceschanged', notify);
}

function salesLine(plan, chat, screens) {
  const target = plan.sales_target;
  if (target?.minimum_daily_sales == null) {
    return chat(getReadyAnswer('daily_sales', { finance: { sales_target: null } }).messageKey);
  }
  if (target.minimum_monthly_sales == null) {
    return screens('sell_to_repay', { amount: formatRupees(target.minimum_daily_sales) });
  }
  const { messageKey, values } = getReadyAnswer('daily_sales', { finance: plan });
  return chat(messageKey, values);
}

function summary(plan, chat, screens, language) {
  const lines = [salesLine(plan, chat, screens)];
  if (plan.loan_amount != null) {
    lines.push(`${screens('loan_to_ask')}: ${formatRupees(plan.loan_amount)}.`);
  }
  if (!plan.sales_target || !plan.affordability || plan.affordability.status != null) {
    const safer = getReadyAnswer('safer_loan', { finance: plan });
    for (const { messageKey, values } of [safer, ...(safer.details ?? [])]) {
      lines.push(chat(messageKey, values));
    }
  }
  return formatForSpeech([...new Set(lines)].join(' '), language);
}

function usePlayback(language) {
  const [speaking, setSpeaking] = useState(false);
  const active = useRef(null);

  const stop = useCallback(() => {
    if (!active.current) return;
    active.current = null;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  useEffect(() => stop, [language, stop]);

  function play(text, voice) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.onend = utterance.onerror = () => {
      if (active.current !== utterance) return;
      active.current = null;
      setSpeaking(false);
    };
    window.speechSynthesis.cancel();
    active.current = utterance;
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  return { speaking, play, stop };
}

export default function ReadAloud({ plan }) {
  const { language, t } = useLanguage('advice');
  const { t: chat } = useLanguage('chat');
  const { t: screens } = useLanguage('screens');
  const hasVoice = useSyncExternalStore(subscribeToVoices, () => Boolean(speechFor(language)), () => false);
  const { speaking, play, stop } = usePlayback(language);

  if (!plan || !hasVoice) return null;

  function toggle() {
    if (speaking) return stop();
    const choice = speechFor(language, summary(plan, chat, screens, language));
    if (choice) play(choice.text, choice.voice);
  }

  return <button type="button" onClick={toggle}>{t(speaking ? 'stop_listening' : 'listen_advice')}</button>;
}
