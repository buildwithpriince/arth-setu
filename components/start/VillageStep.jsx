'use client';

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../language/useLanguage';
import { findVillages } from './answers';
import NearMe from './NearMe';
import styles from './Questions.module.css';
import VillageButton from './VillageButton';

const SEARCH_DEBOUNCE_MS = 300;

function blockAndDistrict({ block, district }) {
  const parts = [block, district].filter(Boolean);
  return parts[0]?.toLowerCase() === parts[1]?.toLowerCase() ? parts[0] : parts.join(', ');
}

export default function VillageStep({ answers, change, villages, quickVillages, spokenName }) {
  const { t } = useLanguage('screens');
  const [typedText, setTypedText] = useState(spokenName || answers.village?.name || '');
  // A spoken name is searched as if the user typed it.
  const [isTyping, setIsTyping] = useState(Boolean(spokenName));
  const text = isTyping ? typedText : (answers.village?.name || typedText);
  const [remoteMatches, setRemoteMatches] = useState(null);
  const [searching, setSearching] = useState(false);
  const prefetchedRef = useRef('');
  const isUserTypingRef = useRef(Boolean(spokenName));

  useEffect(() => {
    const q = text.trim();
    if (!q || !isUserTypingRef.current) {
      setSearching(false);
      return;
    }

    setSearching(true);
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/villages?q=${encodeURIComponent(q)}`, { signal: controller.signal });
        if (res.ok) {
          const data = await res.json();
          setRemoteMatches(Array.isArray(data.villages) ? data.villages : []);
        }
      } catch {
        setRemoteMatches(findVillages(villages, q));
      } finally {
        setSearching(false);
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text, villages]);

  // Speculative prefetch the moment a village is chosen (warm preview with 'retail' if category not yet set).
  useEffect(() => {
    const v = answers.village;
    if (!v || !Number.isFinite(Number(v.lat)) || !Number.isFinite(Number(v.lon))) return;
    const cat = answers.category || 'retail';
    const code = v.village_code || v.code || '';
    const key = `${code}:${cat}`;
    if (prefetchedRef.current === key) return;
    prefetchedRef.current = key;

    const url = `/api/shops?lat=${encodeURIComponent(v.lat)}&lon=${encodeURIComponent(v.lon)}&category=${encodeURIComponent(cat)}&village_code=${encodeURIComponent(code)}`;
    fetch(url).catch(() => {});
  }, [answers.village, answers.category]);

  const localMatches = findVillages(villages, text);
  const matches = text.trim() === '' ? [] : (remoteMatches ?? localMatches);
  // A chosen town may not be in our own list, so it is shown as it is.
  const isChosen = Boolean(answers.village) && (!isTyping || text.trim() === '');
  const rawShown = isChosen ? [answers.village] : matches;
  const shown = rawShown.filter((v, idx, arr) => {
    const code = v.village_code || v.code;
    return arr.findIndex((item) => (item.village_code || item.code) === code) === idx;
  });

  const choose = (village) => {
    isUserTypingRef.current = false;
    setRemoteMatches(null);
    setIsTyping(false);
    setTypedText(village.name);
    change({ village });
  };

  return (
    <>
      <h2>{t('ask_village')}</h2>
      <p className={styles.more}>{t('ask_village_more')}</p>
      <label className={styles.field}>
        {t('your_village')}
        <input
          className={styles.box}
          value={text}
          autoComplete="off"
          onChange={(event) => {
            isUserTypingRef.current = true;
            setIsTyping(true);
            setTypedText(event.target.value);
          }}
        />
      </label>
      <div className={styles.villages}>
        {shown.map((village, index) => (
          <VillageButton
            key={`${village.village_code || village.code || village.name}-${index}`}
            village={village}
            note={blockAndDistrict(village)}
            chosen={answers.village}
            onChoose={choose}
          />
        ))}
      </div>
      {text.trim() !== '' && !isChosen && !searching && matches.length === 0 && <p>{t('no_village')}</p>}
      <p>{t('quick_villages')}</p>
      <div className={styles.choice}>
        {quickVillages.map((village) => {
          const code = village.village_code || village.code;
          const chosenCode = answers.village?.village_code || answers.village?.code;
          return (
            <button key={code} type="button" aria-pressed={code === chosenCode} onClick={() => choose(village)}>
              {village.name}, {village.block}
            </button>
          );
        })}
      </div>
      <NearMe villages={villages} chosen={answers.village} onChoose={choose} />
    </>
  );
}
