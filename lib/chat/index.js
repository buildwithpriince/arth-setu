import { buildPlan } from '@/lib/finance';
import { buildChatFacts } from './adapter-facts.js';
import { chatLocation } from './location.js';
import { chatText } from './messages.js';
import { AI_OUTPUT_JSON_SCHEMA, buildPrompt } from './prompt.js';
import { aiOutputSchema, chatRequestSchema } from './shape.js';
import { whatIfResponse } from './what-if.js';

export const READY_QUESTION_IDS = [
  'daily_sales', 'safer_loan', 'payment_time', 'compare_schemes', 'nearby_shops', 'next_steps',
];

function replyBody(kind, source, reply) {
  return { kind, source, reply, changes: {}, result: null, suggestions: [...READY_QUESTION_IDS] };
}

function fallback(language, reason) {
  console.error('Chat used a ready answer', { reason });
  return { status: 200, body: replyBody('answer', 'ready_made', chatText(language, 'chat_fallback')) };
}

function comparisonInput(inputs, finance) {
  const activity = inputs.activity ?? { dairy: 'make', retail: 'sell' }[inputs.category];
  if (!activity) throw new Error('Activity missing');
  return { project_cost: finance.project_cost, margin: inputs.margin, category: inputs.category, activity,
    special_group: false };
}

function reportFacts(request, deps, calculate) {
  const { inputs, language } = request;
  const location = chatLocation.parse(request.location);
  const finance = inputs ? calculate(inputs) : null;
  const comparison = inputs ? deps.compareSchemes(comparisonInput(inputs, finance)) : null;
  return buildChatFacts({ finance, comparison, location, language, category: inputs?.category }, deps.buildFacts);
}

export async function answerChat(request, deps = {}) {
  const parsed = chatRequestSchema.safeParse(request);
  if (!parsed.success) return { status: 400, body: { error: chatText('en', 'chat_bad_request') } };
  const input = parsed.data;
  const { language, messages } = input;
  const { askGemini, checkText, fillBlanks, buildPlan: calculate = buildPlan } = deps;
  if (!askGemini || !checkText || !fillBlanks) return fallback(language, 'provider_unavailable');
  let stage = 'report_facts';
  try {
    const facts = reportFacts(input, deps, calculate);
    stage = 'model_request';
    const prompt = buildPrompt({ facts, language, messages });
    const output = await askGemini({ prompt, schema: AI_OUTPUT_JSON_SCHEMA });
    stage = 'model_output';
    const { kind, text, changes } = aiOutputSchema.parse(output);
    if (kind === 'what_if') {
      const body = whatIfResponse({ inputs: input.inputs, changes, language }, calculate);
      if (body.source === 'ready_made') {
        console.error('Chat used a ready answer', { reason: 'what_if_needs_input' });
        body.suggestions = [...READY_QUESTION_IDS];
      }
      return { status: 200, body };
    }
    stage = 'reply_check';
    if (!checkText(text, Object.keys(facts)).ok) return fallback(language, 'reply_rejected');
    stage = 'fill_blanks';
    return { status: 200, body: replyBody(kind, 'ai', fillBlanks(text, facts)) };
  } catch {
    return fallback(language, stage);
  }
}
