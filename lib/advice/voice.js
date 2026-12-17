import { z } from 'zod';
import { readExtraPlaces, readVillages } from '@/components/home/villages';
import { askGemini } from './gemini.js';
import { findSpokenName } from './placeNames.js';

export const VoiceExtractShape = z.object({
  village_query: z.string().nullable(),
  category: z.enum(['dairy', 'retail', 'textiles', 'mill', 'repair', 'other']).nullable(),
  business_name: z.string().nullable(),
  activity: z.enum(['make', 'sell']).nullable(),
  margin: z.number().int().positive().nullable(),
  shops_user_count: z.number().int().min(0).nullable(),
});

// "shop" and "दुकान" are not here, because every business can be a shop.
const CATEGORY_KEYWORDS = {
  dairy: ['dairy', 'milk', 'buffalo', 'cow', 'डेयरी', 'दूध', 'भैंस', 'गाय', 'ડેરી', 'દૂધ', 'ભેંસ', 'ગાય'],
  textiles: ['tailor', 'tailoring', 'stitch', 'cloth', 'garment', 'textile', 'सिलाई', 'कपड़ा', 'कपड़े', 'દરજી', 'સિલાઈ', 'કપડાં'],
  mill: ['mill', 'flour', 'atta', 'chakki', 'spice', 'चक्की', 'आटा', 'मसाला', 'ઘંટી', 'લોટ', 'મસાલા'],
  repair: ['repair', 'mechanic', 'puncture', 'मरम्मत', 'રિપેર', 'મરામત'],
  retail: ['retail', 'kirana', 'grocery', 'provision', 'किराना', 'કરિયાણા', 'કરિયાણું'],
};

const NUMBER_WORDS = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twenty: 20, fifty: 50,
  एक: 1, दो: 2, तीन: 3, चार: 4, पांच: 5, पाँच: 5, छह: 6, सात: 7, आठ: 8, नौ: 9, दस: 10, बीस: 20, पचास: 50,
  એક: 1, બે: 2, ત્રણ: 3, ચાર: 4, પાંચ: 5, છ: 6, સાત: 7, આઠ: 8, નવ: 9, દસ: 10, વીસ: 20, પચાસ: 50,
};
const UNITS = { lakh: 100000, lac: 100000, लाख: 100000, લાખ: 100000, thousand: 1000, हजार: 1000, हज़ार: 1000, હજાર: 1000 };
// An amount next to one of these is the loan, not the savings.
const LOAN = 'loan|लोन|कर्ज|લોન';

// \b does not work for Hindi and Gujarati letters, so words are split by this instead.
const NOT_IN_WORD = '(?<![\\p{L}\\p{M}\\d.])';
const AMOUNT = new RegExp(
  `${NOT_IN_WORD}(\\d+(?:\\.\\d+)?|${Object.keys(NUMBER_WORDS).join('|')})\\s*(${Object.keys(UNITS).join('|')})?s?`, 'gu',
);
const LOAN_AFTER = new RegExp(`^[\\p{L}\\p{M}]*\\s*(?:rupees?|रुपये|રૂપિયા)?\\s*(?:का|की|ની|of)?\\s*(?:${LOAN})`, 'u');
const LOAN_BEFORE = new RegExp(`(?:${LOAN})\\s*(?:of|is)?\\s*$`, 'u');
const SMALLEST_PLAIN_AMOUNT = 1000;

function normalizeDigits(text) {
  return text
    .replace(/[०-९]/g, (d) => String('०१२३४५६७८९'.indexOf(d)))
    .replace(/[૦-૯]/g, (d) => String('૦૧૨૩૪૫૬૭૮૯'.indexOf(d)));
}

function findCategory(text) {
  const hasWord = (word) => new RegExp(`${NOT_IN_WORD}${word}${word === 'mill' ? '(?!i)' : ''}`, 'u').test(text);
  return Object.keys(CATEGORY_KEYWORDS).find((category) => CATEGORY_KEYWORDS[category].some(hasWord)) ?? null;
}

function findActivity(text) {
  if (/\b(make|stitch|produce|manufacture)|बना|सिल|બનાવ|સીવ|સિલાઈ/.test(text)) return 'make';
  return /\b(sell|trade|resell)|बेच|વેચ/.test(text) ? 'sell' : null;
}

function findSavings(text) {
  const plain = text.replace(/(\d),(?=\d)/g, '$1');
  for (const match of plain.matchAll(AMOUNT)) {
    const [whole, number, unit] = match;
    const amount = Math.round((NUMBER_WORDS[number] ?? Number(number)) * (UNITS[unit] ?? 1));
    const isLoan = LOAN_AFTER.test(plain.slice(match.index + whole.length)) || LOAN_BEFORE.test(plain.slice(0, match.index));
    if (!isLoan && (unit || amount >= SMALLEST_PLAIN_AMOUNT)) return amount;
  }
  return null;
}

// Tea, coat, queen, black and farm sound like Chhani, Akota, Harni, Kalali and Wadi.
const SOUND_LIKE_PLACES = [
  'ચા', 'ચાની', 'કોટ', 'રાની', 'રાણી', 'કાલી', 'કાળી', 'વાડી', 'चाय', 'चानी', 'कोट', 'रानी', 'काली', 'वाड़ी', 'वाडी',
];

function findVillage(text) {
  const words = ` ${text.replace(/[^\p{L}\p{M}\d]+/gu, ' ')} `;
  const villages = readVillages();
  const areas = readExtraPlaces().filter(({ kind }) => kind === 'area');
  // The longest name first, so "Moti Amli" wins over "Amli".
  const findIn = (names) => names.filter((name) => words.includes(` ${name.toLowerCase()} `)).sort((a, b) => b.length - a.length)[0];
  // Towns such as Vadodara and Savli are block names too. A village comes first: "Por, Vadodara" is Por.
  const lists = [[...villages, ...areas].map(({ name }) => name), villages.map(({ block }) => block)];
  const skip = [...Object.values(CATEGORY_KEYWORDS).flat(), ...SOUND_LIKE_PLACES];
  return findIn(lists[0]) ?? findIn(lists[1]) ?? findSpokenName(text, lists[0], skip) ?? findSpokenName(text, lists[1], skip);
}

const SHOP_COUNT = new RegExp(
  `${NOT_IN_WORD}(\\d{1,2}|${Object.keys(NUMBER_WORDS).join('|')})\\s+(?:similar\\s+)?(?:shops|stores|दुकानें|દુકાનો)(?![\\p{L}\\p{M}])`, 'u',
);

// Only "3 shops", never "one shop": that is usually the shop the person wants to open.
function findShops(text) {
  const number = text.match(SHOP_COUNT)?.[1];
  return number === undefined ? null : NUMBER_WORDS[number] ?? Number(number);
}

// Reads the sentence without AI. null means "not found", so nothing is guessed.
export function parseVoiceFallback(transcript = '') {
  const text = normalizeDigits(transcript).toLowerCase();
  return {
    village_query: findVillage(text),
    category: findCategory(text),
    // Our code cannot tell a business from a person's name, so only the AI fills this.
    business_name: null,
    activity: findActivity(text),
    margin: findSavings(text),
    shops_user_count: findShops(text),
  };
}

function voicePrompt(transcript, language) {
  return [
    'Extract structured business-loan onboarding inputs from this spoken sentence.',
    'The user may speak English, Hindi, Gujarati, or mixed Hinglish/Gujlish.',
    `UI language hint: ${language}.`,
    'Common Vadodara villages: Por (speech recognition sometimes hears "Power" or "Poor", but only read it as Por where a village name belongs), Savli, Padra, Karjan, Dabhoi, Vaghodia, Bhadarva, Chhani, Undera, Dabhasa, Miyagam, Itola.',
    'Fields:',
    '- village_query: the village, town or city name if one is mentioned ("Vadodara" counts), else null. If a village is said with its taluka or district, give only the village. Always write it in English letters, as on Indian maps ("पोर" and "પોર" are "Por").',
    '- category: one of "dairy", "retail" (ONLY for kirana/grocery/general store), "textiles", "mill", "repair", "other" (for custom shops like pickle shop, tea stall), or null.',
    '- business_name: short custom business name ONLY if category is "other" (e.g. "pickle shop"), else null. Never include a person\'s name.',
    '- activity: "make" if making/stitching/producing, "sell" if buying and selling, else null.',
    '- margin: the person\'s OWN SAVINGS in whole Indian rupees (e.g. "1 lakh" -> 100000, "15,000" -> 15000), else null. Never the loan they want.',
    '- shops_user_count: integer count of similar shops nearby if mentioned (e.g. "three shops" -> 3), else null. Never count the shop the person wants to open.',
    'Never guess. Use null for anything the person did not say.',
    `Spoken text: ${JSON.stringify(transcript)}`,
  ].join('\n');
}

// A busy AI often refuses at once and answers the next time. After a long wait we do not ask again.
const QUICK_FAILURE_MS = 3000;

async function askTwice(askFn, request) {
  const start = Date.now();
  try {
    return await askFn(request);
  } catch (error) {
    if (Date.now() - start > QUICK_FAILURE_MS) throw error;
    console.warn('The AI is asked about the voice input again.', error.name, error.status);
    return askFn(request);
  }
}

// Asks Gemini first. Our own reading fills what it missed, or everything when it fails.
export async function extractVoiceInputs({ transcript, language = 'en', askFn = askGemini }) {
  const fallback = parseVoiceFallback(transcript);
  try {
    const ai = await askTwice(askFn, { prompt: voicePrompt(transcript, language), schema: VoiceExtractShape, timeoutMs: 12000 });
    // Our village list is in English letters, so a name in other letters cannot be found.
    if (/[^\x00-\x7f]/.test(ai.village_query ?? '')) ai.village_query = null;
    const merged = Object.fromEntries(Object.keys(fallback).map((key) => [key, ai[key] ?? fallback[key]]));
    return { ...merged, source: 'ai' };
  } catch (error) {
    console.warn('Voice input was read without AI.', error.name, error.status);
    return { ...fallback, source: 'fallback' };
  }
}
