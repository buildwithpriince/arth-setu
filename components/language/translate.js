export const LANGUAGES = ['en', 'hi', 'gu'];
export const DEFAULT_LANGUAGE = 'en';

export function isLanguage(value) {
  return LANGUAGES.includes(value);
}

// While a translation is missing, the user sees the English line.
// If that is missing too, the key itself shows, so we notice the mistake.
export function translate(messages, language, key) {
  return messages[language]?.[key] || messages[DEFAULT_LANGUAGE][key] || key;
}
