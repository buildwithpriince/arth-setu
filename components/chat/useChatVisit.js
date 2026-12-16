import { useState } from 'react';
import { makeChatRequest } from '@/lib/chat/history.js';
import { getReadyAnswer } from '@/lib/chat/ready-made.js';

export const TYPED_QUESTION_LIMIT = 15;

export function useChatVisit(report, language) {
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

  async function getReply(text, payload) {
    setRequest({ state: 'sending', text, payload });
    try {
      const response = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error('Chat request failed');
      const reply = await response.json();
      if (typeof reply.reply !== 'string') throw new Error('Chat reply missing');
      append({ source: reply.source, text: reply.reply });
      setRequest(null);
      setDraft('');
    } catch {
      setRequest({ state: 'failed', text, payload });
    }
  }

  function send(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || sending || limitReached) return;
    if (request?.state === 'failed' && request.text === text) return getReply(text, request.payload);
    const payload = makeChatRequest({ language, report, messages, text });
    setSentCount((count) => count + 1);
    append({ text });
    return getReply(text, payload);
  }

  function retry() {
    if (request?.state === 'failed') return getReply(request.text, request.payload);
  }

  function editDraft(text) {
    if (request?.state === 'failed') setRequest(null);
    setDraft(text);
  }

  return { messages, draft, editDraft, limitReached, sending, failed: request?.state === 'failed',
    askReady, send, retry };
}
