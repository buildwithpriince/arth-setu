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
  retail: ['retail', 'kirana', 'grocery', 'shop', 'store', 'किराना', 'दुकान', 'કરિયાણું', 'દુકાન'],
  textiles: ['tailor', 'tailoring', 'stitch', 'cloth', 'garment', 'textile', 'सिलाई', 'कपड़ा', 'દરજી', 'સિલાઈ', 'કપડાં'],
  mill: ['mill', 'flour', 'atta', 'chakki', 'spice', 'चक्की', 'आटा', 'मसाला', 'ઘંટી', 'લોટ', 'મસાલા'],
  repair: ['repair', 'mechanic', 'puncture', 'service', 'मरम्मत', 'રિપેર', 'મરામત'],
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
      // Prefer longer names first so "Chhota Udaipur" matches before shorter words
      cachedVillageNames.sort((a, b) => b.length - a.length);
    } catch {
      cachedVillageNames = [];
    }
  }
  return cachedVillageNames.find((name) => new RegExp(`\\b${name.toLowerCase()}\\b`).test(cleanText)) || null;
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
 * Extracts village, category, activity, and margin without AI.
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

  const shopsMatch = clean.match(/\b(\d{1,2})\s*(?:similar\s*)?(?:shops?|stores?|दुकान|દુકાન)/i);

  let detected_language = null;
  if (/[\u0A80-\u0AFF]/.test(transcript)) detected_language = 'gu';
  else if (/[\u0900-\u097F]/.test(transcript)) detected_language = 'hi';

  return {
    village_query: findVillageInText(clean),
    category,
    business_name: null,
    activity,
    margin,
    shops_user_count: shopsMatch ? Number(shopsMatch[1]) : null,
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
    'Fields:',
    '- village_query: village or town name in Vadodara district (transliterated to English if spoken in Hindi/Gujarati, e.g. "पोर" -> "Por", "સાવલી" -> "Savli"), else null.',
    '- category: one of "dairy", "retail", "textiles", "mill", "repair", "other", or null.',
    '- business_name: short custom business name ONLY if category is "other" (e.g. "pickle making"), else null.',
    '- activity: "make" if making/stitching/producing, "sell" if buying and selling, else null.',
    '- margin: available own savings in whole Indian rupees (e.g. "1 lakh" -> 100000, "50 thousand" -> 50000), else null.',
    '- shops_user_count: integer count of similar shops nearby if mentioned, else null.',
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
