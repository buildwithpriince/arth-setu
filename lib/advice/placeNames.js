// Reads a village name said in Gujarati or Hindi. Our list has only English spellings,
// so both are turned into the same short "sound" and compared.

const CONSONANTS = {
  ક: 'k', ખ: 'kh', ગ: 'g', ઘ: 'gh', ઙ: 'n', ચ: 'ch', છ: 'chh', જ: 'j', ઝ: 'jh', ઞ: 'n', ટ: 't', ઠ: 'th', ડ: 'd', ઢ: 'dh', ણ: 'n',
  ત: 't', થ: 'th', દ: 'd', ધ: 'dh', ન: 'n', પ: 'p', ફ: 'f', બ: 'b', ભ: 'bh', મ: 'm', ય: 'y', ર: 'r', લ: 'l', ળ: 'l', વ: 'v',
  શ: 'sh', ષ: 'sh', સ: 's', હ: 'h',
};
// "a" is left out, because English spellings add or drop it freely.
const VOWELS = {
  ઇ: 'i', ઈ: 'i', ઉ: 'u', ઊ: 'u', એ: 'e', ઐ: 'ai', ઓ: 'o', ઔ: 'au', ઑ: 'o',
  'િ': 'i', 'ી': 'i', 'ુ': 'u', 'ૂ': 'u', 'ૃ': 'ru', 'ે': 'e', 'ૈ': 'ai', 'ો': 'o', 'ૌ': 'au', 'ૉ': 'o', 'ં': 'n', 'ઁ': 'n',
};
const LETTERS = { ...CONSONANTS, ...VOWELS };

// Hindi letters sit in the same order as Gujarati ones, this many places earlier.
const HINDI_TO_GUJARATI = 0x180;
const HINDI_LETTERS = /[ऀ-ॿ]/g;
const HINDI_DOT = /़/g;
// "પોરમાં" is "in Por", so the ending is taken off.
const ENDINGS = /(માં|થી|ના|ની|નું|નો|में|से)$/u;
const ENDS_WITH_A = /[ાा]$/u;
// Shorter sounds match too many everyday words.
const SHORTEST_SOUND = 3;

function inEnglishLetters(text) {
  const gujarati = text.normalize('NFD').replace(HINDI_DOT, '')
    .replace(HINDI_LETTERS, (letter) => String.fromCharCode(letter.charCodeAt(0) + HINDI_TO_GUJARATI));
  return [...gujarati].map((letter) => LETTERS[letter] ?? '').join('');
}

// "Vaghodia", "Waghodiya" and "વાઘોડિયા" all give "vgodi".
function soundOf(english) {
  return english.toLowerCase().replace(/[^a-z]/g, '')
    .replace(/w/g, 'v').replace(/ph/g, 'f').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/z/g, 'j')
    .replace(/[ah]/g, '').replace(/y/g, 'i').replace(/m(?=[bpvdtkg])/g, 'n').replace(/(.)\1+/g, '$1');
}

// Gives the English name, or null when no name, or more than one, sounds like this.
function nameLike(text, names) {
  const sound = soundOf(inEnglishLetters(text));
  if (sound.length < SHORTEST_SOUND) return null;
  const same = [...new Set(names.filter((name) => soundOf(name) === sound))];
  if (same.length === 1) return same[0];
  // "રામપુર" and "રામપુરા" differ only in the last "a".
  const closest = same.filter((name) => name.endsWith('a') === ENDS_WITH_A.test(text));
  return closest.length === 1 ? closest[0] : null;
}

// skip holds everyday words, such as "ડેરી", that sound like a village.
export function findSpokenName(text, names, skip) {
  const words = text.match(/[\p{L}\p{M}]+/gu) ?? [];
  const isUseful = (word) => !skip.includes(word) && !skip.includes(word.replace(ENDINGS, ''));
  // Two words first, so "છોટા ઉદેપુર" is not cut in half.
  for (const size of [2, 1]) {
    for (let start = 0; start + size <= words.length; start += 1) {
      const part = words.slice(start, start + size);
      if (!part.every(isUseful)) continue;
      const name = nameLike(part.join(' ').replace(ENDINGS, ''), names) ?? nameLike(part.join(' '), names);
      if (name) return name;
    }
  }
  return null;
}
