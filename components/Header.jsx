'use client';

import Link from 'next/link';
import styles from './Header.module.css';
import { LANGUAGE_NAMES } from './language/translate';
import { useLanguage } from './language/useLanguage';

// A small bridge, because "Setu" means bridge.
function Logo() {
  return (
    <svg width="42" height="42" viewBox="0 0 44 44" fill="none" stroke="#fff" strokeWidth="3" aria-hidden="true">
      <rect width="44" height="44" rx="6" fill="var(--brand)" stroke="none" />
      <path d="M6 19Q22 5 38 19" stroke="var(--sun)" strokeWidth="3.5" />
      <path d="M5 24H39M11 24V35M22 24V35M33 24V35M22 12V22M14.5 14V22M29.5 14V22" />
    </svg>
  );
}

function Languages() {
  const { language, setLanguage, t } = useLanguage('screens');
  return (
    <div className={styles.languages} role="group" aria-label={t('choose_language')}>
      {Object.entries(LANGUAGE_NAMES).map(([code, name]) => (
        <button key={code} type="button" lang={code} aria-pressed={code === language} onClick={() => setLanguage(code)}>
          {name}
        </button>
      ))}
    </div>
  );
}

// The same on every page. A page can add its own control as children.
export default function Header({ children }) {
  const { t } = useLanguage('screens');
  return (
    <header className={styles.header}>
      <div className={styles.row}>
        <Link className={styles.name} href="/">
          <Logo />
          <span>{t('app_name')}<small>{t('app_subtitle')}</small></span>
        </Link>
        <Languages />
        <div className={styles.more}>
          <Link href="/about">{t('nav_how')}</Link>
          {children}
        </div>
      </div>
    </header>
  );
}
