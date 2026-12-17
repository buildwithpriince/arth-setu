import { buildFacts } from './facts.js';
import { checkText, fillBlanks } from './check.js';
import { getReadyMadeAdvice } from './ready-made.js';

export { buildFacts, checkText, fillBlanks };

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
 * Builds the full report using deterministic facts and ready-made or AI advice.
 */
export async function buildReport({
  business = 'dairy',
  language = 'en',
  plan = {},
  compare = {},
  location = {},
} = {}) {
  const facts = buildFacts({ location, finance: plan, comparison: compare, language });
  const rawAdvice = getReadyMadeAdvice(business, language);
  const advice = fillAdviceBlanks(rawAdvice, facts);

  return {
    report_id: null,
    source: 'ready_made',
    language,
    business,
    facts,
    advice,
  };
}
