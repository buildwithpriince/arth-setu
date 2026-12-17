import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import request from '@/contracts/chat.request.json';
import response from '@/contracts/chat.response.json';
import sampleReport from '@/contracts/report.response.json';
import { checkText } from '@/lib/advice/check.js';
import { buildFacts } from '@/lib/advice/facts.js';
import { answerChat, READY_QUESTION_IDS } from './index.js';
import { aiOutputSchema } from './shape.js';

const aiAnswer = { kind: 'answer', text: 'See {{loan_amount}}.', changes: {} };
const aiWhatIf = { kind: 'what_if', text: 'This text must disappear.', changes: { margin: 200000 } };
const dependencies = (output = aiAnswer) => ({
  askGemini: vi.fn(async () => output),
  compareSchemes: vi.fn(() => sampleReport.comparison),
  buildFacts,
  checkText: vi.fn(checkText),
  fillBlanks: vi.fn(() => 'See ₹9,00,000.'),
});

beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}));
afterEach(() => vi.restoreAllMocks());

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

test('an invalid location gives a ready answer without a model call', async () => {
  const deps = dependencies();
  const result = await answerChat({ ...request, location: { radius_km: 5 } }, deps);
  expect(result.body.source).toBe('ready_made');
  expect(deps.askGemini).not.toHaveBeenCalled();
});
