'use client';

import { useState } from 'react';
import Icon from '../art/Icon';
import { useLanguage } from '../language/useLanguage';
import { findVillages, nearestVillage } from './answers';
import styles from './Questions.module.css';

const LOCATION_WAIT_MS = 10000;

// Asks the phone only after a tap. The place is compared here and never sent anywhere.
function askPhone(onPlace, onError) {
  if (!navigator.geolocation) {
    onError();
    return;
  }
  const found = ({ coords }) => onPlace({ lat: coords.latitude, lon: coords.longitude });
  navigator.geolocation.getCurrentPosition(found, onError, { timeout: LOCATION_WAIT_MS });
}

function VillageButton({ village, chosen, onChoose }) {
  return (
    <button type="button" aria-pressed={village.code === chosen?.code} onClick={() => onChoose(village)}>
      {/* Some villages share a name, so the block is shown too. */}
      <b>{village.name}</b>
      <span>{village.block}</span>
    </button>
  );
}

export default function VillageStep({ answers, change, villages, quickVillages }) {
  const { t } = useLanguage('screens');
  const [text, setText] = useState('');
  const [message, setMessage] = useState(null);
  const matches = findVillages(villages, text);
  const shown = text.trim() === '' && answers.village ? [answers.village] : matches;

  const choose = (village) => change({ village });
  const chooseQuick = (village) => {
    setText('');
    choose(village);
  };
  const findMe = () => {
    setMessage('finding_location');
    const onPlace = (place) => {
      const village = nearestVillage(villages, place);
      setMessage(village ? null : 'location_far');
      setText('');
      if (village) choose(village);
    };
    askPhone(onPlace, () => setMessage('location_failed'));
  };

  return (
    <>
      <h2>{t('ask_village')}</h2>
      <p className={styles.more}>{t('ask_village_more')}</p>
      <label className={styles.field}>
        {t('your_village')}
        <input className={styles.box} value={text} autoComplete="off" onChange={(event) => setText(event.target.value)} />
      </label>
      <div className={styles.villages}>
        {shown.map((village) => (
          <VillageButton key={village.code} village={village} chosen={answers.village} onChoose={choose} />
        ))}
      </div>
      {text.trim() !== '' && matches.length === 0 && <p>{t('no_village')}</p>}
      <p>{t('quick_villages')}</p>
      <div className={styles.choice}>
        {quickVillages.map((village) => (
          <button key={village.code} type="button" aria-pressed={village.code === answers.village?.code} onClick={() => chooseQuick(village)}>
            {village.name}, {village.block}
          </button>
        ))}
      </div>
      <button type="button" className={styles.second} onClick={findMe}>
        <Icon name="pin" />
        {t('use_location')}
      </button>
      <p className={styles.note} aria-live="polite">{t(message ?? 'location_note')}</p>
    </>
  );
}
