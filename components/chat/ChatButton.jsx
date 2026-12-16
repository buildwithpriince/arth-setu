'use client';

import { useId, useRef, useState } from 'react';
import { useLanguage } from '@/components/language/useLanguage';
import ChatWindow from './ChatWindow.jsx';
import styles from './chat.module.css';

export default function ChatButton({ report = null }) {
  const dialog = useRef(null);
  const dialogId = useId();
  const [open, setOpen] = useState(false);
  const { t } = useLanguage('chat');

  function openChat() {
    if (!dialog.current.open) dialog.current.showModal();
    setOpen(true);
  }

  return (
    <>
      <button type="button" className={styles.launcher} onClick={openChat}
        aria-haspopup="dialog" aria-controls={dialogId} aria-expanded={open}>
        {t('open')}
      </button>
      <ChatWindow dialog={dialog} id={dialogId} report={report} onClose={() => setOpen(false)} />
    </>
  );
}
