'use client';

import Link from 'next/link';
import { useState } from 'react';
import Icon from './art/Icon';
import styles from './Header.module.css';
import { LANGUAGE_LETTERS, LANGUAGE_NAMES } from './language/translate';
import { useLanguage } from './language/useLanguage';

const LINKS = { nav_features: '/#features', nav_how: '/#how', nav_loan: '/#loan', nav_schemes: '/#schemes', nav_area: '/#area' };

// A small bridge, because "Setu" means bridge.
function Logo() {
  return (
    <svg width="42" height="42" viewBox="0 0 44 44" fill="none" stroke="#fff" strokeWidth="3" aria-hidden="true">
      <rect width="44" height="44" rx="11" fill="var(--brand)" stroke="none" />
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
        <button key={code} lang={code} aria-label={name} aria-pressed={code === language} onClick={() => setLanguage(code)}>
          {LANGUAGE_LETTERS[code]}
        </button>
      ))}
    </div>
  );
}

// The same on every page.
export default function Header() {
  const { t } = useLanguage('screens');
  const [isOpen, setIsOpen] = useState(false);
  return (
    <header className={styles.header}>
      <div className={styles.row}>
        <Link className={styles.name} href="/"><Logo />{t('app_name')}</Link>
        <nav className={`${styles.links} ${isOpen ? styles.open : ''}`} aria-label={t('menu')}>
          {Object.entries(LINKS).map(([key, href]) => (
            <Link key={key} href={href} onClick={() => setIsOpen(false)}>{t(key)}</Link>
          ))}
        </nav>
        <Languages />
        <Link className={styles.start} href="/start">{t('start')}</Link>
        <button className={styles.menu} aria-label={t('menu')} aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
          <Icon name="menu" />
        </button>
      </div>
    </header>
  );
}
