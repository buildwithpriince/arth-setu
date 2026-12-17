'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useLanguage } from '@/components/language/useLanguage';
import ChatWindow from './ChatWindow.jsx';
import HelperIcon from './HelperIcon.jsx';
import styles from './chat.module.css';

function useChatViewport(launcher, dialog) {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    function update() {
      // The keyboard can shrink the visible viewport without resizing the page.
      const obscured = window.innerHeight - viewport.height - viewport.offsetTop;
      launcher.current?.style.setProperty('--chat-keyboard', `${Math.max(0, obscured)}px`);
      dialog.current?.style.setProperty('--chat-visible-height', `${viewport.height}px`);
    }

    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
    };
  }, [launcher, dialog]);
}

export default function ChatButton({ report = null }) {
  const launcher = useRef(null);
  const dialog = useRef(null);
  const dialogId = useId();
  const [open, setOpen] = useState(false);
  const { t } = useLanguage('chat');
  useChatViewport(launcher, dialog);

  function openChat() {
    if (!dialog.current.open) dialog.current.showModal();
    setOpen(true);
  }

  return (
    <>
      <button type="button" ref={launcher} className={styles.launcher} onClick={openChat}
        aria-haspopup="dialog" aria-controls={dialogId} aria-expanded={open}>
        <span className={styles.badge}><HelperIcon /></span>
        <span className={styles.launcherText}>
          <b>{t('open')}</b>
          <small>{t('open_more')}</small>
        </span>
      </button>
      <ChatWindow dialog={dialog} id={dialogId} report={report} onClose={() => setOpen(false)} />
    </>
  );
}
