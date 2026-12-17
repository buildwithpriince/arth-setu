import { buildFacts } from './facts.js';
import { checkText, fillBlanks } from './check.js';
import { getReadyMadeAdvice } from './ready-made.js';
import { AdviceShape } from './shape.js';
import { buildAdvicePrompt } from './prompt.js';
import { askGemini } from './gemini.js';

export { buildFacts, checkText, fillBlanks, askGemini };

function validateAdviceFields(advice, facts) {
  const parsed = AdviceShape.safeParse(advice);
  if (!parsed.success) return { ok: false, reason: 'Invalid JSON shape' };

  const allTexts = [
    parsed.data.summary,
    ...parsed.data.good_points,
    ...parsed.data.weak_points,
    ...parsed.data.chances,
    ...parsed.data.risks,
    ...parsed.data.next_steps,
  ];

  for (const text of allTexts) {
    const res = checkText(text, facts);
    if (!res.ok) return res;
  }
  return { ok: true, data: parsed.data };
}

function fillAdviceBlanks(advice, facts) {
  return {
    summary: fillBlanks(advice.summary, facts),
    good_points: advice.good_points.map((item) => fillBlanks(item, facts)),
    weak_points: advice.weak_points.map((item) => fillBlanks(item, facts)),
    chances: advice.chances.map((item) => fillBlanks(item, facts)),
    risks: advice.risks.map((item) => fillBlanks(item, facts)),
    next_steps: advice.next_steps.map((item) => fillBlanks(item, facts)),
  };
}

/**
 * Builds the full report: tries Gemini once, retries once on failure,
 * and falls back to deterministic ready-made advice if Gemini fails.
 */
export async function buildReport({
  business = 'dairy',
  language = 'en',
  plan = {},
  compare = {},
  location = {},
  askFn = askGemini,
} = {}) {
  const facts = buildFacts({ location, finance: plan, comparison: compare });
  const prompt = buildAdvicePrompt({
    business,
    language,
    facts,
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
        source = 'gemini';
        break;
      }
    } catch {
      // Retry once on network/timeout/parse failure, then fall back to ready-made
    }
  }

  if (!rawAdvice) {
    rawAdvice = getReadyMadeAdvice(business, language);
  }

  return {
    report_id: null,
    source,
    language,
    business,
    facts,
    advice: fillAdviceBlanks(rawAdvice, facts),
  };
}
