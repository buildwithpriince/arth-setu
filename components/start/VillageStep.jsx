'use client';

import { useEffect, useRef, useState } from 'react';
import Icon from '../art/Icon';
import { useLanguage } from '../language/useLanguage';
import { findVillages } from './answers';
import styles from './Questions.module.css';

const LOCATION_WAIT_MS = 10000;
const SEARCH_DEBOUNCE_MS = 300;

function askPhone(onPlace, onError) {
  if (!navigator.geolocation) {
    onError({ code: 0 });
    return;
  }
  const found = ({ coords }) =>
    onPlace({ lat: coords.latitude, lon: coords.longitude, accuracy: coords.accuracy });
  navigator.geolocation.getCurrentPosition(found, onError, {
    enableHighAccuracy: true,
    timeout: LOCATION_WAIT_MS,
    maximumAge: 0,
  });
}

function VillageButton({ village, chosen, onChoose }) {
  const code = village.village_code || village.code;
  const chosenCode = chosen?.village_code || chosen?.code;
  const parts = [village.block, village.district].filter(Boolean);
  const subtitle =
    parts.length === 2 && parts[0].toLowerCase() === parts[1].toLowerCase()
      ? parts[0]
      : parts.join(', ');
  return (
    <button type="button" aria-pressed={code === chosenCode} onClick={() => onChoose(village)}>
      <b>{village.name}</b>
      <span>{subtitle}</span>
    </button>
  );
}

export default function VillageStep({ answers, change, villages, quickVillages }) {
  const { t } = useLanguage('screens');
  const [text, setText] = useState(answers.village?.name || '');
  const [remoteMatches, setRemoteMatches] = useState(null);
  const [searching, setSearching] = useState(false);
  const [message, setMessage] = useState(null);
  const [locationSource, setLocationSource] = useState(null);
  const prefetchedRef = useRef('');
  const isUserTypingRef = useRef(false);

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
  const rawShown = text.trim() === '' && answers.village ? [answers.village] : matches;
  const shown = rawShown.filter((v, idx, arr) => {
    const code = v.village_code || v.code;
    return arr.findIndex((item) => (item.village_code || item.code) === code) === idx;
  });

  const choose = (village, source = 'manual') => {
    isUserTypingRef.current = false;
    setRemoteMatches(null);
    setText(village.name);
    setLocationSource(source);
    setMessage(null);
    change({ village });
  };
  const chooseQuick = (village) => {
    choose(village, 'manual');
  };

  const findMe = () => {
    setLocationSource(null);
    setText('');
    change({ village: null });
    setMessage('finding_location');
    const onPlace = async ({ lat, lon, accuracy }) => {
      if (Number.isFinite(accuracy) && accuracy > 3000) {
        setMessage('location_coarse');
        return;
      }
      try {
        const res = await fetch(`/api/villages?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&radius_km=15`);
        if (res.ok) {
          const data = await res.json();
          const nearest = Array.isArray(data.villages) ? data.villages[0] : null;
          if (nearest) {
            choose(nearest, 'gps');
            return;
          }
        }
        setMessage('location_far');
      } catch {
        setMessage('location_failed');
      }
    };
    const onError = (err) => {
      setMessage(err?.code === 1 ? 'location_denied' : 'location_failed');
    };
    askPhone(onPlace, onError);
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
            setText(event.target.value);
          }}
        />
      </label>
      <div className={styles.villages}>
        {shown.map((village, index) => (
          <VillageButton
            key={`${village.village_code || village.code || village.name}-${index}`}
            village={village}
            chosen={answers.village}
            onChoose={choose}
          />
        ))}
      </div>
      {text.trim() !== '' && !searching && matches.length === 0 && <p>{t('no_village')}</p>}
      <p>{t('quick_villages')}</p>
      <div className={styles.choice}>
        {quickVillages.map((village) => {
          const code = village.village_code || village.code;
          const chosenCode = answers.village?.village_code || answers.village?.code;
          return (
            <button key={code} type="button" aria-pressed={code === chosenCode} onClick={() => chooseQuick(village)}>
              {village.name}, {village.block}
            </button>
          );
        })}
      </div>
      <button type="button" className={styles.second} onClick={findMe}>
        <Icon name="pin" />
        {t('use_location')}
      </button>
      <p className={styles.note} aria-live="polite">
        {locationSource === 'ip' && answers.village
          ? `Detected near ${answers.village.name} • Tap 'Use my location' for exact GPS`
          : locationSource === 'gps' && answers.village
            ? `Using GPS location: ${answers.village.name}`
            : locationSource === 'manual' && answers.village
              ? `Selected: ${answers.village.name}`
              : t(message ?? 'location_note')}
      </p>
    </>
  );
}
