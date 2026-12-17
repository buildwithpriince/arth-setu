const LANGUAGE_NAMES = {
  en: 'English',
  hi: 'Hindi (Devanagari script)',
  gu: 'Gujarati (Gujarati script)',
};

/**
 * Builds the prompt for Gemini so it writes plain-language advice
 * matching contracts/report.response.json -> advice, using only {{blanks}}.
 * Handles both known categories and unfamiliar/custom businesses with scheme guidance.
 */
export function buildAdvicePrompt({
  business = 'dairy',
  businessName = null,
  language = 'en',
  facts = {},
  schemes = [],
  repaymentStatus = 'comfortable',
} = {}) {
  const langLabel = LANGUAGE_NAMES[language] || 'English';
  const blankKeys = Object.keys(facts)
    .map((k) => `{{${k}}}`)
    .join(', ');

  const targetBusiness = businessName && businessName.trim()
    ? `${businessName.trim()} (category: ${business})`
    : business;

  const schemeNames = schemes.map((s) => s.name).filter(Boolean).join(', ');
  const statusNote =
    repaymentStatus === 'tight' || repaymentStatus === 'not_affordable'
      ? `The repayment status is "${repaymentStatus}". Start headline kindly and clearly explaining this.`
      : 'Keep the tone encouraging, practical, and honest.';

  return [
    `You are a friendly local business adviser talking to a first-time rural entrepreneur starting: ${targetBusiness}.`,
    `Write every field in ${langLabel}. Use short sentences (under 12 words) and words a 12-year-old knows.`,
    statusNote,
    `Allowed blanks you may use: ${blankKeys || 'none'}.`,
    schemeNames ? `Government schemes available to compare: ${schemeNames}.` : '',
    'STRICT RULES:',
    '1. Never write any number, in digits (0-9, ०-९, ૦-૯) or in words (lakh, crore, thousand, लाख, करोड़, हजार, લાખ, કરોડ, હજાર).',
    '2. Only cite numbers by writing the exact {{blank}} placeholder from the allowed list.',
    '3. Never use jargon: moratorium, EMI, principal, DSCR, break-even, working capital, capital expenditure, leverage, synergy, market penetration.',
    '4. Give specific, practical advice tailored to this exact business (daily buyers, local suppliers, pricing, seasonal risks, and how to test demand cheaply).',
    '5. Include honest government scheme guidance (e.g., "Check {{scheme_name}} at your bank" or "Ask about PMEGP {{pmegp_subsidy}}"; never repeat {{pmegp_subsidy}} twice and never promise loan approval).',
    '6. Do not invent local facts not in the facts below. If a fact is missing, tell the user how to check it locally.',
    '7. Each list (chances, risks, next_steps, and each swot list) must have 1 to 4 items.',
    `Verified facts (reference via {{blank}}): ${JSON.stringify(facts)}`,
  ].filter(Boolean).join('\n');
}
