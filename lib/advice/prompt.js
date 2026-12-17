const LANGUAGE_NAMES = {
  en: 'English',
  hi: 'Hindi (Devanagari script)',
  gu: 'Gujarati (Gujarati script)',
};

/**
 * Builds the prompt for Gemini so it writes plain-language advice
 * using only {{blanks}} and never invents numbers or local facts.
 */
export function buildAdvicePrompt({
  business = 'dairy',
  language = 'en',
  facts = {},
  repaymentStatus = 'comfortable',
} = {}) {
  const langLabel = LANGUAGE_NAMES[language] || 'English';
  const blankKeys = Object.keys(facts)
    .map((k) => `{{${k}}}`)
    .join(', ');

  const statusNote =
    repaymentStatus === 'tight' || repaymentStatus === 'not_affordable'
      ? `The repayment status is "${repaymentStatus}". Start the summary kindly and clearly explaining this.`
      : 'Keep the tone encouraging, practical, and honest.';

  return [
    `You are a friendly local business adviser talking to a first-time rural entrepreneur starting a ${business} business.`,
    `Write every field in ${langLabel}. Use short sentences (under 12 words) and words a 12-year-old knows.`,
    statusNote,
    `Allowed blanks you may use: ${blankKeys || 'none'}.`,
    'STRICT RULES:',
    '1. Never write any number, in digits (0-9, ०-९, ૦-૯) or in words (lakh, crore, thousand, लाख, करोड़, हजार, લાખ, કરોડ, હજાર).',
    '2. Only cite numbers by writing the exact {{blank}} placeholder from the allowed list.',
    '3. Never use jargon: moratorium, EMI, principal, DSCR, break-even, working capital, capital expenditure, leverage, synergy, market penetration.',
    '4. Do not invent local facts that are not in the facts below. If a fact is missing, suggest how the user can check it locally.',
    '5. Fit the advice to this specific business, its seasons, and this budget. Avoid generic advice like "work hard".',
    '6. Each list (good_points, weak_points, chances, risks, next_steps) must have 2 to 4 items.',
    `Verified facts (for context only, reference via {{blank}}): ${JSON.stringify(facts)}`,
  ].join('\n');
}
