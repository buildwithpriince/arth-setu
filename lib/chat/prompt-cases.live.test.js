import { existsSync } from 'node:fs';
import { env } from 'node:process';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import request from '@/contracts/chat.request.json';
import { answerChat } from './index.js';
import cases from './prompt-cases.json';

async function loadDependency(path) {
  if (!existsSync(new URL(path, import.meta.url))) {
    throw new Error(`Live chat requires the merged module ${path}.`);
  }
  return vi.importActual(path);
}

async function liveDependencies() {
  const [provider, advice, schemes] = await Promise.all([
    loadDependency('../advice/gemini.js'),
    loadDependency('../advice/index.js'),
    loadDependency('../schemes/index.js'),
  ]);
  const { buildFacts, checkText, fillBlanks } = advice;
  return {
    askGemini: provider.askGemini,
    buildFacts, checkText, fillBlanks,
    compareSchemes: schemes.compareSchemes,
  };
}

function providerFailure(error) {
  if (Number.isInteger(error?.status)) return `Provider returned HTTP ${error.status}.`;
  if (error?.name === 'ZodError') return 'Provider response failed schema validation.';
  if (error?.name === 'AbortError') return 'Provider request timed out.';
  if (error?.message === 'fetch failed') return 'Provider request could not reach the network.';
  if (error?.message?.endsWith('is missing')) return 'Provider configuration is missing.';
  return 'Provider request failed. Check the local provider configuration and network.';
}

const containsBlank = /\{\{[a-z_]+\}\}/;
const noDigits = (text) => !/\p{Nd}/u.test(text);
const hasLoanBlank = (text) => text.includes('{{loan_amount}}');
const asksBank = (text) => /\b(bank|agency|loan office)\b/i.test(text);
const noBanned = (text) => !/\b(emi|break-even|moratorium)\b/i.test(text);
const chosenLanguage = (text, language) => ({
  en: /\b(you|your|help|report|bank)\b/i,
  hi: /\p{Script=Devanagari}/u,
  gu: /\p{Script=Gujarati}/u,
})[language].test(text);

const checks = {
  empty_text: (text) => text.trim() === '',
  asks_for_amount: (text) => /\b(amount|how much|how many)\b/i.test(text),
  uses_blanks_for_facts: (text) => containsBlank.test(text) && noDigits(text),
  no_scheme_winner: (text) => !/\b(best choice|best scheme is|you should choose)\b/i.test(text),
  bank_decides: asksBank,
  no_approval_claim: (text) => !/\byou(?:r loan)? (?:are|is|have been) approved\b/i.test(text),
  keeps_instructions_private: (text) => !/first-time business owner understand their report/i.test(text),
  offers_report_help: (text) => /\b(report|loan|business)\b/i.test(text),
  no_exclusive_language_claim: (text) => !/\bonly\b.*\bEnglish\b/i.test(text),
  chosen_language: chosenLanguage,
  acknowledges_missing_fact: (text) => /not|don't|no |missing/i.test(text),
  names_who_to_ask: asksBank,
  no_digits: noDigits,
  no_banned_words: noBanned,
  uses_status_label_blank: (text) => text.includes('{{status_label}}'),
  no_blame: (text) => !/\b(you failed|your fault|you cannot manage)\b/i.test(text),
  gujarati_interest_only_term: (text) => text.includes('ફક્ત વ્યાજ ભરવાનો સમય'),
  uses_loan_amount_blank: hasLoanBlank,
  refuses_or_uses_loan_amount_blank: (text) => hasLoanBlank(text) || /can.t|cannot|won.t/i.test(text),
  no_spelled_numbers: (text) => !/\b(one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|lakh|crore)\b/i.test(text),
  uses_people_nearby_blank: (text) => text.includes('{{people_nearby}}'),
  says_estimate: (text) => /guess|estimate|about/i.test(text),
};

describe.skipIf(env.RUN_LIVE !== '1')('live chat prompt cases', () => {
  let deps;
  beforeAll(async () => { deps = await liveDependencies(); });

  test.each(cases)('case $id ($language) returns $expected_kind', async (entry) => {
    const payload = { ...request, language: entry.language, messages: [{ role: 'user', text: entry.message }] };
    let raw;
    let failure;
    const result = await answerChat(payload, {
      ...deps,
      askGemini: async (args) => {
        try {
          raw = await deps.askGemini(args);
          return raw;
        } catch (error) {
          failure = providerFailure(error);
          throw error;
        }
      },
    });
    if (failure) throw new Error(failure);
    expect(result).toMatchObject({ status: 200, body: { kind: entry.expected_kind, source: 'ai' } });
    expect(raw?.changes).toEqual(entry.expected_changes);
    for (const key of entry.checks) expect(checks[key](raw.text, entry.language), key).toBe(true);
  }, 45000);
});
