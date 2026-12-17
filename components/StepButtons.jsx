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

// Put this after <main>. It stays at the bottom of the screen, so the next step is always one tap away.
// form is the id of a form to send first, so the first page can check the answers.
export default function StepButtons({ form }) {
  const { t } = useLanguage('screens');
  const page = usePathname();
  const step = STEPS.findIndex(({ href }) => href === page);
  const back = STEPS[step - 1];
  const next = STEPS[step + 1];
  const nextText = next && `${t('next')}: ${t(next.label)}`;
  return (
    <nav className={styles.bar}>
      <div>
        {back && <Link href={back.href}>{t('back')}</Link>}
        <p>{t('step_of', { number: step + 1, total: STEPS.length })}</p>
        {next && form && <button type="submit" form={form} className={styles.next}>{nextText}</button>}
        {next && !form && <Link className={styles.next} href={next.href}>{nextText}</Link>}
      </div>
    </nav>
  );
}
