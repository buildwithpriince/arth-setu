'use client';

import { useLanguage } from '@/components/language/useLanguage';
import styles from './examples.module.css';

export default function ExamplesLoading() {
  const { t } = useLanguage('screens');
  return (
    <main className={styles.page} aria-busy="true">
      <h1 id="examples-loading-title">{t('example_title')}</h1>
      <progress aria-labelledby="examples-loading-title" />
    </main>
  );
}
