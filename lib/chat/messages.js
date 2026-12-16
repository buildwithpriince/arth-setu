import en from '@/messages/en/chat.json';
import hi from '@/messages/hi/chat.json';
import gu from '@/messages/gu/chat.json';
import { translate } from '@/components/language/translate.js';

const catalogs = { en, hi, gu };

export function chatText(language, key, values) {
  return translate(catalogs, language, key, values);
}

export function hasChatText(language, key) {
  return Boolean(catalogs[language]?.[key]);
}
