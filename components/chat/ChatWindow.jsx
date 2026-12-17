'use client';

import { useEffect, useRef } from 'react';
import { MAX_MESSAGE_LENGTH } from '@/lib/chat/history.js';
import Icon from '@/components/art/Icon';
import { useLanguage } from '@/components/language/useLanguage';
import HelperIcon from './HelperIcon.jsx';
import { useChatVisit } from './useChatVisit.js';
import styles from './chat.module.css';

// Each ready question with its picture from components/art/drawings.js.
const READY_QUESTIONS = {
  daily_sales: 'day',
  safer_loan: 'loan',
  payment_time: 'old',
  compare_schemes: 'cmp',
  nearby_shops: 'shop',
  next_steps: 'tip',
};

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
        {Object.entries(READY_QUESTIONS).map(([key, icon]) => (
          <button type="button" key={key} onClick={() => ask(key)}>
            <Icon name={icon} size={22} />
            {t(key)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function ChatComposer({ visit, t }) {
  const { draft, editDraft, failed, limitReached, retry, send, sending } = visit;
  return (
    <footer className={styles.composer}>
      {sending && <p role="status" className={styles.waiting}><i /><i /><i />{t('sending')}</p>}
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

  // The window's content fills it, so a press on the window itself is a press outside it.
  function closeFromOutside(event) {
    if (event.target === dialog.current) dialog.current.close();
  }

  return (
    <dialog className={styles.window} ref={dialog} id={id} aria-labelledby={`${id}-title`}
      onClose={onClose} onClick={closeFromOutside}>
      <header className={styles.header}>
        <span className={styles.badge}><HelperIcon /></span>
        <div>
          <h2 id={`${id}-title`}>{t('helper')}</h2>
          <p>{t('title')}</p>
        </div>
        <button type="button" aria-label={t('close')} onClick={() => dialog.current.close()}>
          <Icon name="x" />
        </button>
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
