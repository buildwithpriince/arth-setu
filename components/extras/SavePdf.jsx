'use client';

import { useLanguage } from '@/components/language/useLanguage';
import '@/app/print.css';

function printReport() {
  const closedTables = [...document.querySelectorAll('main details:not([open])')]
    .filter((details) => details.querySelector('table'));
  function restoreTables() {
    for (const details of closedTables) details.open = false;
    window.removeEventListener('afterprint', restoreTables);
  }

  for (const details of closedTables) details.open = true;
  window.addEventListener('afterprint', restoreTables);
  try {
    window.print();
  } catch (error) {
    restoreTables();
    throw error;
  }
}

export default function SavePdf() {
  const { t } = useLanguage('screens');

  async function savePdf() {
    await document.fonts.ready;
    printReport();
  }

  return <button type="button" data-report-print onClick={savePdf}>{t('feature_pdf')}</button>;
}
