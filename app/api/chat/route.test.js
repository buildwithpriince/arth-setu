import { beforeEach, expect, test, vi } from 'vitest';
import chatRequest from '@/contracts/chat.request.json';
import chatResponse from '@/contracts/chat.response.json';
import { askGemini } from '@/lib/advice/gemini.js';
import { POST } from './route.js';

vi.mock('@/lib/advice/gemini.js', () => ({ askGemini: vi.fn() }));

beforeEach(() => askGemini.mockReset());

function request(body) {
  return new Request('http://localhost/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

test('uses the real report calculators and advice helpers around one provider call', async () => {
  askGemini.mockResolvedValue({
    kind: 'answer', text: 'Your loan is {{loan_amount}}.', changes: {},
  });

  const response = await POST(request(chatRequest));

  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({
    kind: 'answer', source: 'ai', reply: 'Your loan is ₹9,00,000.',
  });
  expect(askGemini).toHaveBeenCalledTimes(1);
  const [{ prompt }] = askGemini.mock.calls[0];
  expect(prompt).toMatch(/"pmegp_subsidy":"₹[\d,]+"/);
  expect(prompt).toContain('"expected_monthly_sales":"₹1,40,000"');
});

test('rejects an invalid request before calling the provider', async () => {
  const response = await POST(request({ ...chatRequest, messages: [] }));

  expect(response.status).toBe(400);
  expect(askGemini).not.toHaveBeenCalled();
});

test('returns a ready answer when the provider rejects a credential', async () => {
  askGemini.mockRejectedValueOnce(Object.assign(new Error('Invalid credential'), { status: 400 }));
  const response = await POST(request(chatRequest));

  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ kind: 'answer', source: 'ready_made' });
  expect(askGemini).toHaveBeenCalledTimes(1);
});

test.each(['trade', 'sell'])('answers a report question with activity %s', async (activity) => {
  askGemini.mockResolvedValue({
    kind: 'answer', text: 'Your loan is {{loan_amount}}.', changes: {},
  });
  const response = await POST(request({ ...chatRequest, inputs: { ...chatRequest.inputs, activity } }));
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({
    kind: 'answer', source: 'ai', reply: 'Your loan is ₹9,00,000.',
  });
  expect(askGemini.mock.calls[0][0].prompt).toContain('"pmegp_subsidy"');
});

test('recalculates what-if for a report with activity trade', async () => {
  askGemini.mockResolvedValue({
    kind: 'what_if', text: '', changes: chatResponse.changes,
  });
  const response = await POST(request({ ...chatRequest, inputs: { ...chatRequest.inputs, activity: 'trade' } }));
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({
    kind: 'what_if', source: 'ai', changes: chatResponse.changes, result: chatResponse.result,
  });
});

test('rejects unknown report activities before calling the provider', async () => {
  const response = await POST(request({ ...chatRequest, inputs: { ...chatRequest.inputs, activity: 'unknown' } }));
  expect(response.status).toBe(400);
  expect(askGemini).not.toHaveBeenCalled();
});
