'use client';

import { useState } from 'react';
import Icon from '../art/Icon';
import { useLanguage } from '../language/useLanguage';
import { nearestVillages } from './answers';
import { findMyPlace } from './location';
import styles from './Questions.module.css';
import VillageButton from './VillageButton';

// Shows the nearest places and lets the person tap theirs. Near a border,
// the closest centre is not always the village they live in.
// The position is compared here, on the phone, and never sent anywhere.
export default function NearMe({ villages, chosen, onChoose }) {
  const { t } = useLanguage('screens');
  const [near, setNear] = useState([]);
  const [message, setMessage] = useState('location_note');
  const [isFinding, setIsFinding] = useState(false);

  const findMe = async () => {
    setIsFinding(true);
    setNear([]);
    setMessage('finding_location');
    const place = await findMyPlace();
    const found = place ? nearestVillages(villages, place) : [];
    setIsFinding(false);
    setNear(found);
    if (!place) setMessage('location_failed');
    else if (found.length === 0) setMessage('location_far');
    else setMessage(place.isRough ? 'location_rough' : 'location_choose');
  };

  return (
    <>
      <button type="button" className={styles.second} onClick={findMe} disabled={isFinding}>
        <Icon name="pin" />
        {t('use_location')}
      </button>
      <p className={styles.note} aria-live="polite">{t(message)}</p>
      <div className={styles.near}>
        {near.map(({ village, km }) => (
          <VillageButton
            key={village.code}
            village={village}
            note={t('km_away', { km: km.toFixed(1) })}
            chosen={chosen}
            onChoose={onChoose}
          />
        ))}
      </div>
    </>
  );
}
