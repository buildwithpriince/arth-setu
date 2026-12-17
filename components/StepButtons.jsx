'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from './language/useLanguage';
import styles from './StepButtons.module.css';

// The order a new user follows. Add a line here to add a step.
const STEPS = [
  { href: '/', label: 'start' },
  { href: '/report', label: 'nav_loan' },
  { href: '/report/area', label: 'nav_area' },
  { href: '/schemes', label: 'nav_schemes' },
  { href: '/report/full', label: 'nav_report' },
];

// At the bottom of each page, so the next thing to do is always one tap away.
export default function StepButtons() {
  const { t } = useLanguage('screens');
  const page = usePathname();
  const step = STEPS.findIndex(({ href }) => href === page);
  const back = STEPS[step - 1];
  const next = STEPS[step + 1];
  return (
    <nav className={styles.steps}>
      <p>{t('step_of', { number: step + 1, total: STEPS.length })}</p>
      {back && <Link href={back.href}>{t('back')}</Link>}
      {next && <Link className={styles.next} href={next.href}>{t('next')}: {t(next.label)}</Link>}
    </nav>
  );
}
