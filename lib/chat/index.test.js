import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import request from '@/contracts/chat.request.json';
import response from '@/contracts/chat.response.json';
import sampleReport from '@/contracts/report.response.json';
import { checkText } from '@/lib/advice/check.js';
import { buildFacts } from '@/lib/advice/facts.js';
import { buildPlan } from '@/lib/finance';
import { compareSchemes } from '@/lib/schemes';
import { answerChat, READY_QUESTION_IDS } from './index.js';
import { aiOutputSchema } from './shape.js';

const aiAnswer = { kind: 'answer', text: 'See {{loan_amount}}.', changes: {} };
const aiWhatIf = { kind: 'what_if', text: 'This text must disappear.', changes: { margin: 200000 } };
const repairRequest = { ...request, inputs: { ...request.inputs, category: 'repair', activity: undefined } };
const dependencies = (output = aiAnswer) => ({
  askGemini: vi.fn(async () => output),
  compareSchemes: vi.fn(() => sampleReport.comparison),
  buildFacts,
  checkText: vi.fn(checkText),
  fillBlanks: vi.fn(() => 'See ₹9,00,000.'),
});

beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}));
afterEach(() => vi.restoreAllMocks());

test('answers a repair question without an activity', async () => {
  const deps = { ...dependencies(), compareSchemes: vi.fn(compareSchemes) };
  const result = await answerChat(repairRequest, deps);
  expect(result.body).toMatchObject({ kind: 'answer', source: 'ai' });
  expect(deps.compareSchemes).not.toHaveBeenCalled();
  expect(deps.askGemini).toHaveBeenCalledTimes(1);
  expect(deps.askGemini.mock.calls[0][0].prompt).not.toContain('pmegp_subsidy');
  expect(console.error).toHaveBeenCalledWith('Chat skipped comparison', { reason: 'activity_missing' });
});

test.each([
  ['mill', undefined, 'make'],
  ['other', undefined, undefined],
  ['other', 'sell', undefined],
  ['textiles', 'sell', 'sell'],
])('answers for %s with activity %s', async (category, activity, expectedActivity) => {
  const deps = { ...dependencies(), compareSchemes: vi.fn(compareSchemes) };
  const inputs = { ...request.inputs, category, activity };
  const result = await answerChat({ ...request, inputs }, deps);
  expect(result.body).toMatchObject({ kind: 'answer', source: 'ai' });
  if (expectedActivity) {
    expect(deps.compareSchemes).toHaveBeenCalledWith(expect.objectContaining({ activity: expectedActivity }));
  } else {
    expect(deps.compareSchemes).not.toHaveBeenCalled();
  }
});

test('answers with finance facts when comparison calculation fails', async () => {
  const deps = dependencies();
  deps.compareSchemes.mockImplementation(() => { throw new Error('Internal test details'); });
  const result = await answerChat(request, deps);
  expect(result.body).toMatchObject({ kind: 'answer', source: 'ai' });
  expect(deps.askGemini.mock.calls[0][0].prompt).not.toContain('pmegp_subsidy');
  expect(console.error).toHaveBeenCalledWith('Chat skipped comparison', { reason: 'calculation_failed' });
});

test('recalculates a repair what-if without an activity', async () => {
  const deps = { ...dependencies(aiWhatIf), compareSchemes: vi.fn(compareSchemes) };
  const plan = buildPlan({ ...repairRequest.inputs, ...aiWhatIf.changes });
  const result = await answerChat(repairRequest, deps);
  expect(result.body).toMatchObject({
    kind: 'what_if', source: 'ai', changes: aiWhatIf.changes,
    result: {
      loan_amount: plan.loan_amount,
      quarterly_instalment: plan.quarterly_instalment,
      minimum_daily_sales: plan.sales_target.minimum_daily_sales,
      status: plan.affordability.status,
      safer_loan_amount: plan.affordability.safer_loan_amount,
    },
  });
});

test('recalculates finance and comparison, checks blank names and calls the model once', async () => {
  const deps = dependencies();
  const result = await answerChat({ ...request, finance: { loan_amount: 10 } }, deps);
  expect(result.body).toMatchObject({ kind: 'answer', source: 'ai', reply: 'See ₹9,00,000.' });
  expect(deps.askGemini).toHaveBeenCalledTimes(1);
  expect(deps.askGemini.mock.calls[0][0].prompt).toContain('₹9,00,000');
  expect(deps.askGemini.mock.calls[0][0].schema).toBe(aiOutputSchema);
  expect(deps.checkText).toHaveBeenCalledWith(aiAnswer.text, expect.arrayContaining(['loan_amount']));
  expect(deps.compareSchemes).toHaveBeenCalledWith(expect.objectContaining({ project_cost: 1000000 }));
});

test('ignores what-if text and returns the contract numbers with the safer amount', async () => {
  const deps = dependencies(aiWhatIf);
  const result = await answerChat(request, deps);
  expect(result.body).toMatchObject({ kind: 'what_if', changes: response.changes, result: response.result });
  expect(result.body.reply).toContain('This loan is too big for now.');
  expect(result.body.reply).toContain('₹7,72,647');
  expect(result.body.reply).not.toContain(aiWhatIf.text);
  expect(deps.askGemini).toHaveBeenCalledTimes(1);
  expect(deps.fillBlanks).not.toHaveBeenCalled();
});

test.each([{ margin: -1 }, { margin: 10000001 }, { extra: 1 }])('refuses bad changes %j', async (changes) => {
  const result = await answerChat(request, dependencies({ ...aiWhatIf, changes }));
  expect(result.body).toMatchObject({
    source: 'ready_made', result: null, changes: {}, suggestions: READY_QUESTION_IDS,
  });
});

test.each(['Amount 9', 'रकम ९', 'રકમ ૯', '{{unknown_blank}}'])(
  'falls back when the real checker rejects %s',
  async (text) => {
    const deps = dependencies({ ...aiAnswer, text });
    const result = await answerChat(request, deps);
    expect(result).toMatchObject({ status: 200, body: { source: 'ready_made', suggestions: READY_QUESTION_IDS } });
    expect(deps.fillBlanks).not.toHaveBeenCalled();
  },
);

test.each(['askGemini', 'checkText', 'fillBlanks'])('does not retry or leak errors from %s', async (key) => {
  const deps = dependencies();
  deps[key].mockImplementation(() => { throw new Error('Internal test details'); });
  const result = await answerChat(request, deps);
  expect(result).toMatchObject({ status: 200, body: { source: 'ready_made' } });
  expect(result.body.reply).not.toContain('Internal test details');
  expect(deps.askGemini).toHaveBeenCalledTimes(1);
});

test('bad requests return 400 and unavailable providers return 200', async () => {
  expect((await answerChat({ ...request, messages: [] })).status).toBe(400);
  expect(await answerChat(request)).toMatchObject({
    status: 200, body: { source: 'ready_made', suggestions: READY_QUESTION_IDS },
  });
});

test.each([
  ['ApiError', 429, 'ApiError', 429],
  ['AbortError', undefined, 'AbortError', null],
  ['ZodError', undefined, 'ZodError', null],
  ['untrusted name', 'untrusted status', 'Error', null],
])('logs only safe provider failure metadata for %s', async (name, status, errorClass, httpStatus) => {
  const deps = dependencies();
  deps.askGemini.mockRejectedValueOnce(Object.assign(new Error('untrusted message'), { name, status }));
  const result = await answerChat(request, deps);

  expect(result.body.source).toBe('ready_made');
  expect(console.error).toHaveBeenCalledExactlyOnceWith('Chat used a ready answer', {
    reason: 'model_request', errorClass, httpStatus,
  });
});

test('an invalid location gives a ready answer without a model call', async () => {
  const deps = dependencies();
  const result = await answerChat({ ...request, location: { radius_km: 5 } }, deps);
  expect(result.body.source).toBe('ready_made');
  expect(deps.askGemini).not.toHaveBeenCalled();
});
