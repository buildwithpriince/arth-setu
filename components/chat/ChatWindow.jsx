'use client';

import { useEffect, useRef } from 'react';
import { MAX_MESSAGE_LENGTH } from '@/lib/chat/history.js';
import { useLanguage } from '@/components/language/useLanguage';
import { useChatVisit } from './useChatVisit.js';
import styles from './chat.module.css';

const READY_QUESTIONS = [
  'daily_sales', 'safer_loan', 'payment_time', 'compare_schemes', 'nearby_shops', 'next_steps',
];

function ChatMessages({ messages, t, listRef }) {
  return (
    <ol ref={listRef} className={styles.messages} aria-live="polite" aria-relevant="additions">
      {messages.map(({ source, messageKey, questionKey, text, values, details }, index) => (
        <li key={index} className={source ? styles.reply : styles.question}>
          {source && <span className={styles.source}>
            {t(source === 'ai' ? 'ai_answer' : 'ready_answer')}
          </span>}
          {messageKey ? t(messageKey, values) : questionKey ? t(questionKey) : text}
          {details?.map((line, position) => (
            <p key={position}>{t(line.messageKey, line.values)}</p>
          ))}
        </li>
      ))}
    </ol>
  );
}

function ReadyQuestions({ ask, t }) {
  return (
    <fieldset className={styles.ready}>
      <legend>{t('ready_questions')}</legend>
      <div>
        {READY_QUESTIONS.map((key) => (
          <button type="button" key={key} onClick={() => ask(key)}>{t(key)}</button>
        ))}
      </div>
    </fieldset>
  );
}

function ChatComposer({ visit, t }) {
  const { draft, editDraft, failed, limitReached, retry, send, sending } = visit;
  return (
    <footer className={styles.composer}>
      {sending && <p role="status">{t('sending')}</p>}
      {failed && <div className={styles.error}>
        <p role="alert">{t('send_error')}</p>
        <button type="button" onClick={retry}>{t('retry')}</button>
      </div>}
      {limitReached ? <p role="status">{t('limit')}</p> : (
        <form onSubmit={send}>
          <label>
            {t('question')}
            <input type="text" value={draft} onChange={(event) => editDraft(event.target.value)}
              maxLength={MAX_MESSAGE_LENGTH} readOnly={sending} />
          </label>
          <button type="submit" disabled={sending || !draft.trim()}>{t('send')}</button>
        </form>
      )}
    </footer>
  );
}

export default function ChatWindow({ dialog, id, onClose, report }) {
  const { t, language } = useLanguage('chat');
  const visit = useChatVisit(report, language);
  const messages = useRef(null);
  const messageCount = visit.messages.length;

  useEffect(() => {
    if (messageCount && dialog.current.open) {
      messages.current.lastElementChild?.scrollIntoView({ block: 'nearest' });
    }
  }, [dialog, messageCount]);

  return (
    <dialog className={styles.window} ref={dialog} id={id} aria-labelledby={`${id}-title`} onClose={onClose}>
      <header className={styles.header}>
        <h2 id={`${id}-title`}>{t('title')}</h2>
        <button type="button" onClick={() => dialog.current.close()}>{t('close')}</button>
      </header>
      <div className={styles.content}>
        <p>{t('intro')}</p>
        <p className={styles.privacy}>{t('privacy')}</p>
        <ChatMessages messages={visit.messages} t={t} listRef={messages} />
        <ReadyQuestions ask={visit.askReady} t={t} />
      </div>
      <ChatComposer visit={visit} t={t} />
    </dialog>
  );
}
