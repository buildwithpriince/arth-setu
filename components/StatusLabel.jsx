'use client';

import { useLanguage } from './language/useLanguage';
import styles from './StatusLabel.module.css';

const ICONS = {
  comfortable: 'M5 13l5 5L19 7',
  tight: 'M12 5v9M12 18.5v.5',
  not_affordable: 'M6 6l12 12M18 6L6 18',
};

// Always an icon and words, because some people cannot tell the colours apart.
export default function StatusLabel({ status }) {
  const { t } = useLanguage('screens');
  return (
    <p className={`${styles.label} ${styles[status]}`} aria-live="polite">
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        <path d={ICONS[status]} />
      </svg>
      {t(`status_${status}`)}
    </p>
  );
}
