import { buildFacts } from './facts.js';
import { checkText, fillBlanks } from './check.js';
import { getReadyMadeAdvice } from './ready-made.js';
import { AdviceShape } from './shape.js';
import { buildAdvicePrompt } from './prompt.js';
import { askGemini } from './gemini.js';

export { buildFacts, checkText, fillBlanks, askGemini };

function collectTexts(advice) {
  return [
    advice.headline,
    advice.customers,
    ...advice.chances.flatMap((c) => [c.title, c.why, c.first_step]),
    ...advice.swot.strengths,
    ...advice.swot.weaknesses,
    ...advice.swot.opportunities,
    ...advice.swot.threats,
    ...advice.risks.flatMap((r) => [r.risk, r.how_to_reduce]),
    advice.competition,
    advice.pricing,
    advice.money,
    ...advice.next_steps,
  ];
}

// "10 km" must come from {{radius_km}}, with its unit right after it.
const KM = 'km|kilometers?|kilometres?|किमी|किलोमीटर|કિમી|કિલોમીટર';
const KM_WITHOUT_NUMBER = new RegExp(`(?<!#[\\s-]*)(?<![\\p{L}\\p{M}])(?:${KM})(?![a-z])`, 'iu');
const RADIUS_WITHOUT_KM = new RegExp(`#(?![\\s-]*(?:${KM}))`, 'iu');

// The AI sometimes writes the name of a fact instead of its {{blank}}, so the number is lost.
export function checkBlanksUsed(text) {
  // '#' marks where the distance goes. The other blanks are taken out.
  const outside = text.replaceAll('{{radius_km}}', '#').replace(/\{\{[a-z0-9_]+\}\}/g, '');
  if (/[{}]|[a-z]_[a-z]/i.test(outside) || /pmegp subsidy/i.test(outside)) return { ok: false, reason: 'A fact name is written as a word' };
  if (KM_WITHOUT_NUMBER.test(outside) || RADIUS_WITHOUT_KM.test(outside)) return { ok: false, reason: 'A distance has no number or no unit' };
  return { ok: true };
}

// These lines state facts about money and the place, so our code writes them and the AI does not.
function withOwnFactLines(advice, category, lang, facts) {
  const { customers, competition, money } = getReadyMadeAdvice(category, lang, facts);
  return { ...advice, customers, competition, money };
}

function validateAdviceFields(advice, facts) {
  const parsed = AdviceShape.safeParse(advice);
  if (!parsed.success) return { ok: false, reason: 'Invalid JSON shape' };

  for (const text of collectTexts(parsed.data)) {
    const res = checkText(text, facts);
    if (!res.ok) return res;
    const used = checkBlanksUsed(text);
    if (!used.ok) return used;
  }
  return { ok: true, data: parsed.data };
}

function fillAdviceBlanks(advice, facts) {
  const fill = (s) => fillBlanks(s, facts);
  return {
    headline: fill(advice.headline),
    customers: fill(advice.customers),
    chances: advice.chances.map((c) => ({
      title: fill(c.title),
      why: fill(c.why),
      first_step: fill(c.first_step),
    })),
    swot: {
      strengths: advice.swot.strengths.map(fill),
      weaknesses: advice.swot.weaknesses.map(fill),
      opportunities: advice.swot.opportunities.map(fill),
      threats: advice.swot.threats.map(fill),
    },
    risks: advice.risks.map((r) => ({
      risk: fill(r.risk),
      how_to_reduce: fill(r.how_to_reduce),
    })),
    competition: fill(advice.competition),
    pricing: fill(advice.pricing),
    money: fill(advice.money),
    next_steps: advice.next_steps.map(fill),
  };
}

/**
 * Builds the full contract-aligned report:
 * tries Gemini once, retries once on failure, and falls back to ready-made advice.
 */
export async function buildReport({
  inputs = {},
  business = 'dairy',
  language = 'en',
  plan = {},
  compare = {},
  location = {},
  askFn = askGemini,
} = {}) {
  const category = inputs.category || business;
  const lang = inputs.language || language;
  // The status is a code word such as 'not_affordable', so it must never reach the screen.
  const { repayment_status: _code, ...facts } = buildFacts({ location, finance: plan, comparison: compare });
  const prompt = buildAdvicePrompt({
    business: category,
    businessName: inputs.business_name ?? null,
    language: lang,
    facts,
    schemes: compare?.options ?? [],
    repaymentStatus: plan?.affordability?.status ?? 'comfortable',
  });

  let rawAdvice = null;
  let source = 'ready_made';
  let problem = '';

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const candidate = await askFn({ prompt: prompt + problem, schema: AdviceShape });
      const check = validateAdviceFields(withOwnFactLines(candidate, category, lang, facts), facts);
      if (check.ok) {
        rawAdvice = check.data;
        source = 'ai';
        break;
      }
      problem = `\nYour last answer was rejected: ${check.reason}. Fix this.`;
    } catch {
      // Retry once on network/timeout/parse failure, then fall back to ready-made
    }
  }

  if (!rawAdvice) {
    rawAdvice = getReadyMadeAdvice(category, lang, facts);
  }

  return {
    report_id: null,
    meta: {
      source,
      language: lang,
      created_at: new Date().toISOString(),
    },
    inputs,
    location,
    finance: plan,
    comparison: compare,
    advice: fillAdviceBlanks(rawAdvice, facts),
  };
}
