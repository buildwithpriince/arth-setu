import { useState } from 'react';
import { getReadyAnswer } from '@/lib/chat/ready-made.js';
import { sampleTypedReply } from './fake-chat-reply.js';

export const TYPED_QUESTION_LIMIT = 15;

export function useChatVisit(report) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [sentCount, setSentCount] = useState(0);
  const [request, setRequest] = useState(null);
  const limitReached = sentCount >= TYPED_QUESTION_LIMIT;
  const sending = request?.state === 'sending';

  function append(...entries) {
    setMessages((previous) => [...previous, ...entries]);
  }

  function askReady(questionKey) {
    append({ questionKey }, { ...getReadyAnswer(questionKey, report), source: 'ready_made' });
  }

  async function getReply(text) {
    setRequest({ state: 'sending', text });
    try {
      append(await sampleTypedReply());
      setRequest(null);
      setDraft('');
    } catch {
      setRequest({ state: 'failed', text });
    }
  }

  function send(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || sending || limitReached) return;
    if (request?.state === 'failed' && request.text === text) return getReply(text);
    setSentCount((count) => count + 1);
    append({ text });
    return getReply(text);
  }

  function retry() {
    if (request?.state === 'failed') return getReply(request.text);
  }

  function editDraft(text) {
    if (request?.state === 'failed') setRequest(null);
    setDraft(text);
  }

  return { messages, draft, editDraft, limitReached, sending, failed: request?.state === 'failed',
    askReady, send, retry };
}
