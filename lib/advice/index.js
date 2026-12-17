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

function validateAdviceFields(advice, facts) {
  const parsed = AdviceShape.safeParse(advice);
  if (!parsed.success) return { ok: false, reason: 'Invalid JSON shape' };

  for (const text of collectTexts(parsed.data)) {
    const res = checkText(text, facts);
    if (!res.ok) return res;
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
  const facts = buildFacts({ location, finance: plan, comparison: compare });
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

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const candidate = await askFn({ prompt, schema: AdviceShape });
      const check = validateAdviceFields(candidate, facts);
      if (check.ok) {
        rawAdvice = check.data;
        source = 'ai';
        break;
      }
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
