'use client';

import { useLanguage } from '@/components/language/useLanguage';
import styles from './examples.module.css';

export default function ExamplesError({ retry }) {
  const { t } = useLanguage('screens');
  const { t: chatText } = useLanguage('chat');
  return (
    <main className={styles.page}>
      <h1>{t('example_title')}</h1>
      <p role="alert">{t('not_available')}</p>
      <button type="button" onClick={() => retry()}>{chatText('retry')}</button>
    </main>
  );
}
