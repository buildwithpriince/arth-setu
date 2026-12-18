// Picks a voice that can really say our words, and the text to give it.
// Many computers have no Gujarati voice. An English voice then reads Gujarati
// with an English tone, so it is never used for Hindi or Gujarati.

// Hindi voices can stand in for Gujarati, after the letters are changed (see below).
const VOICE_ORDER = {
  gu: ['gu', 'hi'],
  hi: ['hi'],
  en: ['en'],
};

// These names mark the newer, clearer voices in Chrome, Edge and Android.
const CLEAR_VOICE = /natural|online|google/i;

// Gujarati and Hindi letters sit in the same order in Unicode, 0x180 apart.
// So each Gujarati letter becomes the same Hindi letter, and a Hindi voice says the words right.
const GUJARATI_START = 0x0a80;
const GUJARATI_END = 0x0aff;
const GUJARATI_TO_HINDI = 0x180;

export function gujaratiToHindiLetters(text) {
  return [...text].map((letter) => {
    const code = letter.codePointAt(0);
    const isGujarati = code >= GUJARATI_START && code <= GUJARATI_END;
    return isGujarati ? String.fromCodePoint(code - GUJARATI_TO_HINDI) : letter;
  }).join('');
}

function baseLanguage(voice) {
  return voice.lang?.toLowerCase().split(/[-_]/)[0];
}

function bestVoice(voices, code) {
  const matching = voices.filter((voice) => baseLanguage(voice) === code);
  const indian = matching.filter((voice) => /-in$/i.test(voice.lang));
  const pool = indian.length ? indian : matching;
  return pool.find((voice) => CLEAR_VOICE.test(voice.name)) ?? pool[0] ?? null;
}

// Returns { voice, text } ready to speak, or null when no voice fits.
export function chooseSpeech(voices = [], language = 'en', text = '') {
  for (const code of VOICE_ORDER[language] ?? VOICE_ORDER.en) {
    const voice = bestVoice(voices, code);
    if (!voice) continue;
    const needsHindiLetters = language === 'gu' && code === 'hi';
    return { voice, text: needsHindiLetters ? gujaratiToHindiLetters(text) : text };
  }
  return null;
}
