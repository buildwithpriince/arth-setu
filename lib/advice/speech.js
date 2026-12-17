const RUPEE_WORDS = {
  en: 'rupees',
  hi: 'रुपये',
  gu: 'રૂપિયા',
};

const LANG_PREFERENCES = {
  gu: ['gu-in', 'gu', 'hi-in', 'hi', 'en-in'],
  hi: ['hi-in', 'hi', 'en-in'],
  en: ['en-in', 'en'],
};

/**
 * Strips Indian-grouping commas inside numbers (e.g. ₹4,00,000 -> 400000 rupees)
 * so browser TTS reads the complete number instead of splitting on commas.
 */
export function formatForSpeech(text = '', language = 'en') {
  const unit = RUPEE_WORDS[language] || RUPEE_WORDS.en;
  return text
    .replace(/₹\s*(\d[\d,]*)/g, (_, num) => `${num.replace(/,/g, '')} ${unit}`)
    .replace(/(\d),(?=\d)/g, '$1');
}

/**
 * Picks the best available browser TTS voice for the chosen language,
 * preferring native Gujarati/Hindi voices and falling back to Indian voices.
 */
export function pickVoice(voices = [], language = 'en') {
  const prefs = LANG_PREFERENCES[language] || LANG_PREFERENCES.en;
  for (const tag of prefs) {
    const exact = voices.find((v) => v.lang?.toLowerCase() === tag);
    if (exact) return exact;
    const prefix = voices.find((v) => v.lang?.toLowerCase().startsWith(tag));
    if (prefix) return prefix;
  }
  return null;
}
