import { chatText } from './messages.js';

export const MAX_CHAT_MESSAGES = 6;
export const MAX_MESSAGE_LENGTH = 500;

export function makeChatRequest({ language, report, messages, text }) {
  const history = messages.slice(-(MAX_CHAT_MESSAGES - 1)).map((entry) => {
    const role = entry.source ? 'assistant' : 'user';
    const rendered = entry.messageKey ? chatText(language, entry.messageKey, entry.values)
      : entry.questionKey ? chatText(language, entry.questionKey) : entry.text;
    return { role, text: rendered.slice(0, MAX_MESSAGE_LENGTH) };
  });
  return {
    language,
    messages: [...history, { role: 'user', text }],
    inputs: report?.inputs ?? null,
    location: report?.location ?? null,
  };
}
