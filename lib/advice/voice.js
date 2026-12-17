import { z } from 'zod';
import { askGemini } from './gemini.js';

export const VoiceExtractShape = z.object({
  village_query: z.string().nullable(),
  category: z.enum(['dairy', 'retail', 'textiles', 'mill', 'repair', 'other']).nullable(),
  business_name: z.string().nullable(),
  margin: z.number().int().positive().nullable(),
});

const CATEGORY_KEYWORDS = {
  dairy: ['dairy', 'milk', 'buffalo', 'cow', 'डेयरी', 'दूध', 'ડેરી', 'દૂધ'],
  retail: ['retail', 'kirana', 'grocery', 'shop', 'store', 'किराना', 'दुकान', 'કરિયાણું', 'દુકાન'],
  textiles: ['tailor', 'tailoring', 'stitch', 'cloth', 'garment', 'textile', 'सिलाई', 'कपड़ा', 'દરજી', 'સિલાઈ', 'કપડાં'],
  mill: ['mill', 'flour', 'atta', 'chakki', 'spice', 'चक्की', 'आटा', 'मसाला', 'ઘંટી', 'લોટ', 'મસાલા'],
  repair: ['repair', 'mechanic', 'puncture', 'service', 'मरम्मत', 'રિપેર', 'મરામત'],
};

function normalizeDigits(text) {
  const devanagari = '०१२३४५६७८९';
  const gujarati = '૦૧૨૩૪૫૬૭૮૯';
  return text
    .replace(/[०-९]/g, (d) => String(devanagari.indexOf(d)))
    .replace(/[૦-૯]/g, (d) => String(gujarati.indexOf(d)));
}

/**
 * Deterministic fallback parser for voice transcripts in English, Hindi, or Gujarati.
 * Extracts margin (handles lakh/हजार/હજાર) and business category without AI.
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

  return {
    village_query: null,
    category,
    business_name: null,
    margin,
  };
}

/**
 * Uses Gemini to extract { village_query, category, business_name, margin } from a voice transcript,
 * falling back to deterministic regex parsing if Gemini is unavailable.
 */
export async function extractVoiceInputs({ transcript, language = 'en', askFn = askGemini }) {
  const fallback = parseVoiceFallback(transcript);
  const prompt = [
    'Extract structured business-loan onboarding inputs from this spoken sentence.',
    `Language hint: ${language}.`,
    'Fields:',
    '- village_query: village or town name in Vadodara district if mentioned, else null.',
    '- category: one of "dairy", "retail", "textiles", "mill", "repair", "other", or null.',
    '- business_name: short custom business name ONLY if category is "other" (e.g. "pickle making"), else null.',
    '- margin: available own savings in whole Indian rupees (e.g. "1 lakh" -> 100000, "50 thousand" -> 50000), else null.',
    `Spoken text: "${transcript}"`,
  ].join('\n');

  try {
    const aiResult = await askFn({ prompt, schema: VoiceExtractShape, timeoutMs: 12000 });
    return {
      village_query: aiResult.village_query ?? fallback.village_query,
      category: aiResult.category ?? fallback.category,
      business_name: aiResult.business_name ?? fallback.business_name,
      margin: aiResult.margin ?? fallback.margin,
      source: 'ai',
    };
  } catch {
    return { ...fallback, source: 'fallback' };
  }
}
