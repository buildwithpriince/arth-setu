import { expect, test, vi } from 'vitest';
import { POST } from '@/app/api/chat/route.js';
import report from '@/contracts/report.response.json';
import { makeChatRequest } from './history.js';
import { chatRequestSchema } from './shape.js';

test('the client sends the last five existing messages and the new typed question', () => {
  const messages = Array(8).fill({ source: 'ai', text: 'x'.repeat(600) });
  messages.push({ questionKey: 'daily_sales' });
  const payload = makeChatRequest({ language: 'en', report, messages, text: 'My question' });
  expect(chatRequestSchema.safeParse(payload).success).toBe(true);
  expect(Object.keys(payload).sort()).toEqual(['inputs', 'language', 'location', 'messages']);
  expect(payload.messages).toHaveLength(6);
  expect(payload.messages[0]).toEqual({ role: 'assistant', text: 'x'.repeat(500) });
  expect(payload.messages.at(-2)).toEqual({ role: 'user', text: 'How much must I sell each day?' });
  expect(payload.messages.at(-1)).toEqual({ role: 'user', text: 'My question' });
});

test('the route works without a report and returns ready answers while the provider is unavailable', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const call = (body) => POST(new Request('http://localhost/api/chat', { method: 'POST', body }));
  try {
    const payload = makeChatRequest({ language: 'en', report: null, messages: [], text: 'My question' });
    const response = await call(JSON.stringify(payload));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ source: 'ready_made', result: null });
    expect((await call('{')).status).toBe(400);
  } finally {
    log.mockRestore();
  }
});
