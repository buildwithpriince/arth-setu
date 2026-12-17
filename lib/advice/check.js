// Banned terms from docs/WORDS.md so AI uses plain language and never writes numbers in words.
export const BANNED_WORDS = [
  'moratorium',
  'emi',
  'principal',
  'dscr',
  'break-even',
  'working capital',
  'capital expenditure',
  'leverage',
  'synergy',
  'market penetration',
  'lakh',
  'crore',
  'thousand',
  'लाख',
  'करोड़',
  'हजार',
  'લાખ',
  'કરોડ',
  'હજાર',
];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasBannedWord(text) {
  const lower = text.toLowerCase();
  for (const word of BANNED_WORDS) {
    const isLatin = /^[a-z\s-]+$/i.test(word);
    if (isLatin) {
      // Word boundaries prevent false positives like "remind", "premium", "chemist", "semi"
      const regex = new RegExp(`\\b${escapeRegex(word.toLowerCase())}\\b`, 'i');
      if (regex.test(lower)) return word;
    } else if (lower.includes(word)) {
      return word;
    }
  }
  return null;
}

/**
 * Validates AI-generated text before blanks are filled.
 * Accepts either a facts object (per CONTRACTS.md) or an array of allowed blank keys.
 */
export function checkText(text, factsOrBlanks = {}) {
  if (typeof text !== 'string' || text.trim() === '') {
    return { ok: false, reason: 'Text is empty' };
  }

  const allowedBlanks = Array.isArray(factsOrBlanks)
    ? factsOrBlanks
    : Object.keys(factsOrBlanks);

  // Strip valid {{blank}} placeholders before checking for digits
  const withoutBlanks = text.replace(/\{\{([a-z0-9_]+)\}\}/g, (full, key) => {
    return allowedBlanks.includes(key) ? ' ' : full;
  });

  // /\p{Nd}/u catches ASCII (0-9), Devanagari (०-९), and Gujarati (૦-૯) digits
  if (/\p{Nd}/u.test(withoutBlanks)) {
    return { ok: false, reason: 'Contains a digit outside a blank' };
  }

  const remainingBlanks = [...withoutBlanks.matchAll(/\{\{([^}]+)\}\}/g)];
  if (remainingBlanks.length > 0) {
    return { ok: false, reason: `Unknown blank: ${remainingBlanks[0][1]}` };
  }

  const banned = hasBannedWord(withoutBlanks);
  if (banned) {
    return { ok: false, reason: `Contains banned word: ${banned}` };
  }

  return { ok: true };
}

/**
 * Replaces {{key}} placeholders with verified values from facts.
 */
export function fillBlanks(text, facts = {}) {
  return text.replace(/\{\{([a-z0-9_]+)\}\}/g, (full, key) => {
    return key in facts ? facts[key] : full;
  });
}
