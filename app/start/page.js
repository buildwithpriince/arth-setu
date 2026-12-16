'use client';

import Header from '@/components/Header';
import { useLanguage } from '@/components/language/useLanguage';

// A placeholder. The questions replace it in Task 6.
export default function Start() {
  const { t } = useLanguage('screens');
  return (
    <>
      <Header />
      <main style={{ padding: 20 }}>{t('start_coming')}</main>
    </>
  );
}
