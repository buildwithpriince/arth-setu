import { describe, it, expect, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const { saveReport, loadReport } = await import('./save.js');

describe('saveReport & loadReport', () => {
  it('returns UUID when Supabase insert succeeds and null when it fails', async () => {
    const fakeDb = () => ({
      from: () => ({
        insert: () => ({
          select: () => ({
            single: async () => ({ data: { id: '11111111-1111-4111-8111-111111111111' }, error: null }),
          }),
        }),
      }),
    });
    const id = await saveReport({ language: 'en', inputs: {}, result: {}, dbFn: fakeDb });
    expect(id).toBe('11111111-1111-4111-8111-111111111111');

    const brokenDb = () => {
      throw new Error('Missing SUPABASE_URL');
    };
    const fallbackId = await saveReport({ language: 'en', inputs: {}, result: {}, dbFn: brokenDb });
    expect(fallbackId).toBeNull();
  });

  it('rejects non-UUID with 400, missing row with 404, and returns 200 when found', async () => {
    expect((await loadReport('not-a-uuid')).status).toBe(400);

    const emptyDb = () => ({
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({ data: null, error: null }),
          }),
        }),
      }),
    });
    expect((await loadReport('11111111-1111-4111-8111-111111111111', { dbFn: emptyDb })).status).toBe(404);

    const foundDb = () => ({
      from: () => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: { id: '11111111-1111-4111-8111-111111111111', result: { meta: { source: 'ready_made' } } },
              error: null,
            }),
          }),
        }),
      }),
    });
    const res = await loadReport('11111111-1111-4111-8111-111111111111', { dbFn: foundDb });
    expect(res.status).toBe(200);
    expect(res.report.report_id).toBe('11111111-1111-4111-8111-111111111111');
  });
});
