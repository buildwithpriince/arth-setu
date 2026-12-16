export const DEFAULT_LANGUAGE = 'en';
export const LANGUAGE_NAMES = { en: 'English', hi: 'हिन्दी', gu: 'ગુજરાતી' };
// For the small buttons on the cover: the first letter of each alphabet.
export const LANGUAGE_LETTERS = { en: 'A', hi: 'अ', gu: 'અ' };

export function isLanguage(value) {
  return Object.hasOwn(LANGUAGE_NAMES, value);
}

// While a translation is missing, the user sees the English line.
// If that is missing too, the key itself shows, so we notice the mistake.
// values fills blanks: 'Sells {sales}' with { sales: '₹500' } gives 'Sells ₹500'.
export function translate(messages, language, key, values = {}) {
  const line = messages[language]?.[key] || messages[DEFAULT_LANGUAGE][key] || key;
  return line.replace(/\{(\w+)\}/g, (blank, name) => values[name] ?? blank);
}
