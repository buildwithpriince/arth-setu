'use client';

import Link from 'next/link';
import styles from './Header.module.css';
import { LANGUAGE_NAMES } from './language/translate';
import { useLanguage } from './language/useLanguage';

// For every page after the cover. A plain <select> uses the phone's own list, so it stays light.
export default function Header() {
  const { language, setLanguage, t } = useLanguage('screens');
  return (
    <header className={styles.header}>
      <Link className={styles.name} href="/">
        {t('app_name')}
      </Link>
      <select
        className={styles.language}
        aria-label={t('choose_language')}
        value={language}
        onChange={(event) => setLanguage(event.target.value)}
      >
        {Object.entries(LANGUAGE_NAMES).map(([code, name]) => (
          <option key={code} value={code} lang={code}>
            {name}
          </option>
        ))}
      </select>
    </header>
  );
}
