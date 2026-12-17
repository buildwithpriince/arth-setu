'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import StatusLabel from '@/components/StatusLabel';
import { useLanguage } from '@/components/language/useLanguage';
import { answersFromExample } from '@/components/start/answers';
import { setAnswers } from '@/components/start/useAnswers';
import styles from './examples.module.css';

function ExampleCard({ example, open, pending, t }) {
  const { name, village, inputs, status } = example;
  return (
    <article className={styles.card}>
      <h2>{name}</h2>
      <p>{t(`shop_${inputs.category}`)} · {village.name}</p>
      <StatusLabel status={status} />
      <p>{t('example_note')}</p>
      <button type="button" disabled={pending} onClick={() => open(example)}>
        {t('nav_loan')} · {name}
      </button>
    </article>
  );
}

export default function Examples({ examples }) {
  const { t } = useLanguage('screens');
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function open(example) {
    setAnswers(answersFromExample(example));
    startTransition(() => router.push('/report'));
  }

  return (
    <>
      <Header />
      <main className={styles.page} aria-busy={pending}>
        <h1>{t('example_title')}</h1>
        {examples.length ? <div className={styles.cases}>
          {examples.map((example) => <ExampleCard key={example.id} {...{ example, open, pending, t }} />)}
        </div> : <p>{t('not_available')}</p>}
      </main>
    </>
  );
}
