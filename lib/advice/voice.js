import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { askGemini } from './gemini.js';

export const VoiceExtractShape = z.object({
  village_query: z.string().nullable(),
  category: z.enum(['dairy', 'retail', 'textiles', 'mill', 'repair', 'other']).nullable(),
  business_name: z.string().nullable(),
  activity: z.enum(['make', 'sell']).nullable(),
  margin: z.number().int().positive().nullable(),
  shops_user_count: z.number().int().min(0).nullable(),
  detected_language: z.enum(['en', 'hi', 'gu']).nullable(),
});

const CATEGORY_KEYWORDS = {
  dairy: ['dairy', 'milk', 'buffalo', 'cow', 'डेयरी', 'दूध', 'ડેરી', 'દૂધ'],
  retail: ['retail', 'kirana', 'grocery', 'provision', 'किराना', 'કરિયાણું'],
  textiles: ['tailor', 'tailoring', 'stitch', 'cloth', 'garment', 'textile', 'सिलाई', 'कपड़ा', 'દરજી', 'સિલાઈ', 'કપડાં'],
  mill: ['mill', 'flour', 'atta', 'chakki', 'spice', 'चक्की', 'आटा', 'मसाला', 'ઘંટી', 'લોટ', 'મસાલા'],
  repair: ['repair', 'mechanic', 'puncture', 'service', 'मरम्मत', 'રિપેર', 'મરામત'],
};

const WORD_NUMBERS = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  एक: 1, दो: 2, तीन: 3, चार: 4, पांच: 5, पाँच: 5, छह: 6, सात: 7, आठ: 8, नौ: 9, दस: 10,
  એક: 1, બે: 2, ત્રણ: 3, ચાર: 4, પાંચ: 5, છ: 6, સાત: 7, આઠ: 8, નવ: 9, દસ: 10,
};

const PHONETIC_VILLAGES = {
  power: 'Por',
  poor: 'Por',
  pour: 'Por',
};

let cachedVillageNames = null;
function findVillageInText(cleanText) {
  if (!cachedVillageNames) {
    cachedVillageNames = [];
    try {
      const csv = fs.readFileSync(path.resolve(process.cwd(), 'data', 'villages_vadodara.csv'), 'utf8');
      for (const line of csv.split(/\r?\n/).slice(1)) {
        const cols = line.split(',');
        const name = cols[1]?.trim();
        const block = cols[2]?.trim();
        if (name && name.length >= 3) cachedVillageNames.push(name);
        if (block && block.length >= 3 && !cachedVillageNames.includes(block)) {
          cachedVillageNames.push(block);
        }
      }
      cachedVillageNames.sort((a, b) => b.length - a.length);
    } catch {
      cachedVillageNames = [];
    }
  }
  const direct = cachedVillageNames.find((name) => new RegExp(`\\b${name.toLowerCase()}\\b`).test(cleanText));
  if (direct) return direct;

  for (const [alias, realName] of Object.entries(PHONETIC_VILLAGES)) {
    if (new RegExp(`\\b${alias}\\b`).test(cleanText)) return realName;
  }
  return null;
}

function normalizeDigits(text) {
  const devanagari = '०१२३४५६७८९';
  const gujarati = '૦૧૨૩૪૫૬૭૮૯';
  return text
    .replace(/[०-९]/g, (d) => String(devanagari.indexOf(d)))
    .replace(/[૦-૯]/g, (d) => String(gujarati.indexOf(d)));
}

/**
 * Deterministic fallback parser for voice transcripts in English, Hindi, or Gujarati.
 * Extracts village, category, activity, margin, and shops count without AI.
 */
export function parseVoiceFallback(transcript = '') {
  const clean = normalizeDigits(transcript).toLowerCase();

  let category = null;
  for (const [cat, words] of Object.entries(CATEGORY_KEYWORDS)) {
    if (words.some((w) => clean.includes(w))) {
      category = cat;
      break;
    }
  }

  let business_name = null;
  if (!category && /\b(shop|store|stall|business|center|centre|making|parlour|parlor)\b|दुकान|દુકાન/.test(clean)) {
    category = 'other';
    const phrase = transcript
      .replace(/^(power|poor|por|savli|padra|karjan)\b/i, '')
      .replace(/(\d[\d,]*|\b(?:one|two|three|four|five|six|seven|eight|nine|ten)\b).*$/i, '')
      .trim();
    if (phrase.length >= 3) business_name = phrase;
  }

  let activity = null;
  if (/\b(make|stitch|produce|manufacture)\b|बना|सिल|सिलाई|બનાવ|સીવ|સિલાઈ/.test(clean)) activity = 'make';
  else if (/\b(sell|trade|resell|buy and sell)\b|बेच|વેચ/.test(clean)) activity = 'sell';

  let margin = null;
  const lakhMatch = clean.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|lac|लाख|લાખ)/i);
  const thousandMatch = clean.match(/(\d+(?:\.\d+)?)\s*(?:thousand|k|हजार|હજાર)/i);
  const numMatch = clean.replace(/,/g, '').match(/\b(\d{4,7})\b/);

  if (lakhMatch) {
    margin = Math.round(Number(lakhMatch[1]) * 100000);
  } else if (thousandMatch) {
    margin = Math.round(Number(thousandMatch[1]) * 1000);
  } else if (numMatch) {
    margin = Number(numMatch[1]);
  }

  let shops_user_count = null;
  const shopsDigitMatch = clean.match(/\b(\d{1,2})\s*(?:similar\s*)?(?:shops?|stores?|दुकानें?|દુકાનો?)/i);
  if (shopsDigitMatch) {
    shops_user_count = Number(shopsDigitMatch[1]);
  } else {
    const wordPattern = Object.keys(WORD_NUMBERS).join('|');
    const shopsWordMatch = clean.match(new RegExp(`(${wordPattern})\\s*(?:similar\\s*)?(?:shops?|stores?|दुकानें?|દુકાનો?)`, 'i'));
    if (shopsWordMatch) {
      shops_user_count = WORD_NUMBERS[shopsWordMatch[1].toLowerCase()] ?? null;
    }
  }

  let detected_language = null;
  if (/[\u0A80-\u0AFF]/.test(transcript)) detected_language = 'gu';
  else if (/[\u0900-\u097F]/.test(transcript)) detected_language = 'hi';

  return {
    village_query: findVillageInText(clean),
    category,
    business_name,
    activity,
    margin,
    shops_user_count,
    detected_language,
  };
}

/**
 * Uses Gemini to extract structured onboarding inputs from a voice transcript,
 * merging with deterministic fallback so missing AI fields still resolve accurately.
 */
export async function extractVoiceInputs({ transcript, language = 'en', askFn = askGemini }) {
  const fallback = parseVoiceFallback(transcript);
  const prompt = [
    'Extract structured business-loan onboarding inputs from this spoken sentence.',
    'The user may speak English, Hindi, Gujarati, or mixed Hinglish/Gujlish.',
    `UI language hint: ${language}.`,
    'Common Vadodara villages: Por (speech recognition sometimes hears "Power" or "Poor"), Savli, Padra, Karjan, Dabhoi, Waghodia, Bhadarva, Dabhasa, Miyagam, Itola.',
    'Fields:',
    '- village_query: village or town name in Vadodara district (transliterated to English if spoken in Hindi/Gujarati, e.g. "पोर" -> "Por", "Power" -> "Por"), else null.',
    '- category: one of "dairy", "retail" (ONLY for kirana/grocery/general store), "textiles", "mill", "repair", "other" (for custom shops like pickle shop, tea stall, beauty parlour), or null.',
    '- business_name: short custom business name ONLY if category is "other" (e.g. "pickle shop"), else null.',
    '- activity: "make" if making/stitching/producing, "sell" if buying and selling, else null.',
    '- margin: available own savings in whole Indian rupees (e.g. "1 lakh" -> 100000, "15,000" -> 15000), else null.',
    '- shops_user_count: integer count of similar shops nearby if mentioned (e.g. "three shops" -> 3), else null.',
    '- detected_language: "en", "hi", or "gu" based on the spoken language.',
    `Spoken text: "${transcript}"`,
  ].join('\n');

  try {
    const aiResult = await askFn({ prompt, schema: VoiceExtractShape, timeoutMs: 12000 });
    return {
      village_query: aiResult.village_query ?? fallback.village_query,
      category: aiResult.category ?? fallback.category,
      business_name: aiResult.business_name ?? fallback.business_name,
      activity: aiResult.activity ?? fallback.activity,
      margin: aiResult.margin ?? fallback.margin,
      shops_user_count: aiResult.shops_user_count ?? fallback.shops_user_count,
      detected_language: aiResult.detected_language ?? fallback.detected_language,
      source: 'ai',
    };
  } catch {
    return { ...fallback, source: 'fallback' };
  }
}
